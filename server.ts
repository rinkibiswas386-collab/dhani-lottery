import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import bodyParser from "body-parser";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, getDocs, updateDoc, increment } from "firebase/firestore";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read firebase config
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(__dirname, "firebase-applet-config.json"), "utf8"));
const fbApp = initializeApp(firebaseConfig);
const db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);

const GAME_TYPES = ["1m", "3m", "5m"] as const;
type GameType = typeof GAME_TYPES[number];

const DURATIONS: Record<GameType, number> = {
  "1m": 60,
  "3m": 180,
  "5m": 300
};

interface GameState {
  timer: number;
  period: string;
  lastResult: any | null;
}

const gameStates: Record<GameType, GameState> = {
  "1m": { timer: 60, period: "", lastResult: null },
  "3m": { timer: 180, period: "", lastResult: null },
  "5m": { timer: 300, period: "", lastResult: null }
};

function generatePeriod(type: GameType) {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const totalMinutes = date.getHours() * 60 + date.getMinutes();
  const suffix = type === "1m" ? totalMinutes : type === "3m" ? Math.floor(totalMinutes / 3) : Math.floor(totalMinutes / 5);
  return `${year}${month}${day}${String(suffix).padStart(4, "0")}`;
}

async function finalizeGame(type: GameType) {
  const period = gameStates[type].period;
  const result = Math.floor(Math.random() * 10);
  const color = [0, 5].includes(result) ? "violet" : [1, 3, 7, 9].includes(result) ? "green" : "red";
  const size = result >= 5 ? "big" : "small";

  const resultData = {
    period,
    type,
    result,
    color,
    size,
    status: "finalized",
    endTime: new Date().toISOString()
  };

  gameStates[type].lastResult = resultData;

  try {
    // Save to Firestore
    await setDoc(doc(db, "games", `${type}_${period}`), resultData);
    
    // Settle Bets
    const betsQuery = query(collection(db, "bets"), where("period", "==", period), where("gameType", "==", type), where("status", "==", "pending"));
    const betsSnapshot = await getDocs(betsQuery);
    
    for (const betDoc of betsSnapshot.docs) {
      const bet = betDoc.data();
      let won = false;
      let winAmount = 0;

      if (bet.selectionType === "number" && Number(bet.selection) === result) won = true;
      if (bet.selectionType === "color" && bet.selection === color) won = true;
      if (bet.selectionType === "size" && bet.selection === size) won = true;

      // Special handling for violet (0 and 5)
      if (bet.selectionType === "color") {
        if (color === "violet") {
          // If violet wins, color bets on red(0) or green(5) get half or full depending on logic.
          // Standard Daman logic: 0/5 result -> color win (red/green) = 1.5x, violet win = 4.5x.
          if (bet.selection === color) winAmount = bet.amount * 4.5;
          else if ((result === 0 && bet.selection === "red") || (result === 5 && bet.selection === "green")) winAmount = bet.amount * 1.5;
        } else {
          if (won) winAmount = bet.amount * 2;
        }
      } else if (bet.selectionType === "number" && won) {
        winAmount = bet.amount * 9;
      } else if (bet.selectionType === "size" && won) {
        winAmount = bet.amount * 2;
      }

      const status = won || winAmount > 0 ? "won" : "lost";
      await updateDoc(doc(db, "bets", betDoc.id), { status, winAmount });

      if (winAmount > 0) {
        await updateDoc(doc(db, "users", bet.userId), {
          winningBalance: increment(winAmount),
          balance: increment(winAmount)
        });
      }
    }

    console.log(`Finalized ${type} game for period ${period}: ${result}`);
  } catch (error) {
    console.error("Error finalizing game:", error);
  }
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] }
  });

  app.use(cors());
  app.use(bodyParser.json());

  // Initialize periods
  GAME_TYPES.forEach(type => {
    gameStates[type].period = generatePeriod(type);
  });

  // Game Loop
  setInterval(async () => {
    for (const type of GAME_TYPES) {
      gameStates[type].timer--;
      if (gameStates[type].timer <= 0) {
        await finalizeGame(type);
        gameStates[type].timer = DURATIONS[type];
        gameStates[type].period = generatePeriod(type);
      }
    }
    io.emit("timer_sync", gameStates);
  }, 1000);

  io.on("connection", (socket) => {
    socket.emit("timer_sync", gameStates);
  });

  // API for Admin Override (Simplified for now)
  app.post("/api/admin/override", (req, res) => {
    const { type, result } = req.body;
    // ... logic to override next result ...
    res.json({ status: "ok" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(3000, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:3000`);
  });
}

startServer();
