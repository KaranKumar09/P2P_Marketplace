import { Server } from "socket.io";

// Increase max listeners to prevent warning
if (typeof process !== 'undefined') {
  process.setMaxListeners(20);
}

export default function SocketHandler(req, res) {
  if (res.socket.server.io) {
    console.log("Socket is already running");
    res.end();
    return;
  }

  console.log("Initializing Socket.io server...");

  const io = new Server(res.socket.server, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    },
    transports: ['polling', 'websocket']
  });
  
  res.socket.server.io = io;

  io.on("connection", (socket) => {
    console.log("✅ Client connected:", socket.id);
    
    socket.on("send-message", (obj) => {
      console.log("📨 Broadcasting message:", obj);
      io.emit("receive-message", obj);
    });
    
    socket.on("disconnect", (reason) => {
      console.log("❌ Client disconnected:", socket.id, "Reason:", reason);
    });

    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });
  
  console.log("✅ Socket.io server initialized");
  res.end();
}