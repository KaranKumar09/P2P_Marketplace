import { Server } from "socket.io";

// Increase max listeners to prevent warning
if (typeof process !== 'undefined') {
  process.setMaxListeners(20);
}

export default function SocketHandler(req, res) {
  if (res.socket.server.io) {
    res.end();
    return;
  }

  const io = new Server(res.socket.server, {
    path: '/api/socket',
    addTrailingSlash: false,
  });
  res.socket.server.io = io;

  io.on("connection", (socket) => {
    socket.on("send-message", (obj) => {
      io.emit("receive-message", obj);
    });
    
    // Clean up on disconnect
    socket.on("disconnect", () => {
      // Cleanup logic if needed
    });
  });
  
  res.end();
}