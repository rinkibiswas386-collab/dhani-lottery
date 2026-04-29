import { io } from "socket.io-client";

// The server runs on the same port as the app
const socket = io();

export default socket;
