import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, History, Trophy, Info, ChevronRight, Check } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, orderBy, limit, onSnapshot, doc, updateDoc, increment } from 'firebase/firestore';
import { GameState, UserProfile, GameType, GameResult, Bet } from '../types';

interface WinGoProps {
  gameStates: Record<string, GameState>;
  profile: UserProfile | null;
}

export default function WinGo({ gameStates, profile }: WinGoProps) {
  const [selectedType, setSelectedType] = useState<GameType>('1m');
  const [betModal, setBetModal] = useState<{ selection: string, type: 'color'|'size'|'number' } | null>(null);
  const [betAmount, setBetAmount] = useState(10);
  const [history, setHistory] = useState<GameResult[]>([]);
  const [myBets, setMyBets] = useState<Bet[]>([]);

  const state = gameStates[selectedType] || { timer: 0, period: '...', lastResult: null };

  useEffect(() => {
    // Fetch History
    const q = query(
      collection(db, "games"),
      where("type", "==", selectedType),
      orderBy("endTime", "desc"),
      limit(10)
    );
    const unsubHistory = onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(d => d.data() as GameResult));
    });

    // Fetch My Bets
    if (profile?.uid) {
      const bq = query(
        collection(db, "bets"),
        where("userId", "==", profile.uid),
        where("gameType", "==", selectedType),
        orderBy("createdAt", "desc"),
        limit(10)
      );
      const unsubBets = onSnapshot(bq, (snapshot) => {
        setMyBets(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Bet)));
      });
      return () => { unsubHistory(); unsubBets(); };
    }

    return () => unsubHistory();
  }, [selectedType, profile?.uid]);

  const handleBet = async () => {
    if (!profile || !betModal) return;
    if (profile.balance < betAmount) {
      alert("Insufficient Balance!");
      return;
    }

    try {
      const betData: Omit<Bet, 'id'> = {
        userId: profile.uid,
        gameId: `${selectedType}_${state.period}`,
        period: state.period,
        gameType: selectedType,
        amount: betAmount,
        selection: betModal.selection,
        selectionType: betModal.type,
        status: 'pending',
        winAmount: 0,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, "bets"), betData);
      await updateDoc(doc(db, "users", profile.uid), {
        balance: increment(-betAmount)
      });
      setBetModal(null);
    } catch (error) {
      console.error("Bet error:", error);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-4 space-y-6">
      {/* Game Type Selector */}
      <div className="flex bg-bg-card rounded-2xl p-1 gap-1 border border-primary/20">
        {(['1m', '3m', '5m'] as GameType[]).map((t) => (
          <button
            key={t}
            onClick={() => setSelectedType(t)}
            className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${selectedType === t ? 'bg-primary text-bg-deep shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white'}`}
          >
            Win Go {t}
          </button>
        ))}
      </div>

      {/* Timer Card */}
      <div className="bg-gradient-to-br from-bg-card to-bg-deep rounded-3xl p-6 border border-primary/20 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-primary/10 transition-all" />
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-primary text-[10px] font-bold tracking-[0.2em] uppercase mb-1">Current Period</p>
            <h3 className="text-xl font-bold font-mono tracking-wider">{state.period}</h3>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-[10px] font-bold tracking-[0.2em] uppercase mb-1">Time Left</p>
            <div className="flex items-center gap-2 text-primary">
              <Timer className="w-5 h-5 animate-pulse" />
              <span className="text-3xl font-black font-mono">{formatTime(state.timer)}</span>
            </div>
          </div>
        </div>

        {/* Voting Options */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <VoteBtn label="Green" color="bg-green-500 shadow-green-500/20" onClick={() => setBetModal({ selection: 'green', type: 'color' })} />
          <VoteBtn label="Violet" color="bg-violet-500 shadow-violet-500/20" onClick={() => setBetModal({ selection: 'violet', type: 'color' })} />
          <VoteBtn label="Red" color="bg-red-500 shadow-red-500/20" onClick={() => setBetModal({ selection: 'red', type: 'color' })} />
        </div>

        <div className="flex gap-3 mb-6">
          <BigSmallBtn label="Big" color="bg-yellow-600 shadow-yellow-600/20" onClick={() => setBetModal({ selection: 'big', type: 'size' })} />
          <BigSmallBtn label="Small" color="bg-blue-600 shadow-blue-600/20" onClick={() => setBetModal({ selection: 'small', type: 'size' })} />
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <NumberBtn 
              key={num} 
              num={num} 
              onClick={() => setBetModal({ selection: String(num), type: 'number' })} 
            />
          ))}
        </div>
      </div>

      {/* History & My Bets Tabs */}
      <div className="bg-bg-card rounded-3xl overflow-hidden border border-primary/10">
        <div className="p-4 border-b border-primary/10 flex justify-between items-center">
          <h4 className="text-sm font-bold flex items-center gap-2">
            <History className="w-4 h-4 text-primary" />
            Game History
          </h4>
          <button className="text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-1">
            More <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-gray-500 border-b border-primary/5">
                <th className="px-4 py-3 font-medium">Period</th>
                <th className="px-4 py-3 font-medium">Number</th>
                <th className="px-4 py-3 font-medium">Big/Small</th>
                <th className="px-4 py-3 font-medium">Color</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row, idx) => (
                <tr key={idx} className="border-b border-primary/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 font-mono">{row.period.slice(-4)}</td>
                  <td className={`px-4 py-3 font-bold text-lg ${colorText(row.color)}`}>{row.result}</td>
                  <td className="px-4 py-3 uppercase font-medium">{row.size}</td>
                  <td className="px-4 py-3">
                    <div className={`w-3 h-3 rounded-full ${colorBg(row.color)} shadow-sm`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Betting Modal */}
      <AnimatePresence>
        {betModal && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-20">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setBetModal(null)}
            />
            <motion.div 
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              className="bg-bg-card w-full max-w-md rounded-t-[3rem] p-8 relative border-t-2 border-primary shadow-2xl"
            >
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1 bg-white/10 rounded-full" />
              <h3 className="text-2xl font-black mb-1 capitalize text-center">{betModal.selection} Selected</h3>
              <p className="text-center text-gray-400 text-sm mb-8">Choose your bet amount</p>
              
              <div className="grid grid-cols-4 gap-3 mb-8">
                {[10, 50, 100, 500].map(amt => (
                  <button 
                    key={amt}
                    onClick={() => setBetAmount(amt)}
                    className={`py-3 rounded-2xl font-black transition-all ${betAmount === amt ? 'bg-primary text-bg-deep' : 'bg-white/5 text-gray-400'}`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between mb-8 bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-gray-400 font-bold text-sm">Total Amount</span>
                <span className="text-primary text-2xl font-black italic">₹{betAmount}</span>
              </div>

              <button 
                onClick={handleBet}
                className="w-full py-5 bg-gradient-to-r from-primary to-accent text-bg-deep font-black rounded-3xl shadow-xl shadow-primary/20 active:scale-95 transition-all text-xl uppercase tracking-widest"
              >
                Confirm Bet
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function VoteBtn({ label, color, onClick }: { label: string, color: string, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`${color} py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all`}>
      {label}
    </button>
  );
}

function BigSmallBtn({ label, color, onClick }: { label: string, color: string, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex-1 ${color} py-4 rounded-2xl font-black text-lg uppercase italic tracking-widest shadow-lg active:scale-95 transition-all`}>
      {label}
    </button>
  );
}

function NumberBtn({ num, onClick }: { num: number, onClick: () => void }) {
  const isViolet = [0, 5].includes(num);
  const isGreen = [1, 3, 7, 9].includes(num);
  const colorClass = isViolet ? 'from-violet-500 to-violet-600' : isGreen ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600';
  
  return (
    <button 
      onClick={onClick}
      className={`aspect-square rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center font-black text-xl shadow-lg active:scale-95 transition-all border border-white/10`}
    >
      {num}
    </button>
  );
}

const colorBg = (c: string) => {
  switch (c) {
    case 'red': return 'bg-red-500';
    case 'green': return 'bg-green-500';
    case 'violet': return 'bg-violet-500';
    default: return 'bg-gray-500';
  }
};

const colorText = (c: string) => {
  switch (c) {
    case 'red': return 'text-red-500';
    case 'green': return 'text-green-500';
    case 'violet': return 'text-violet-500';
    default: return 'text-gray-500';
  }
};
