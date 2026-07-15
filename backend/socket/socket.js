const connectedUsers = new Map();

let io;

export const initializeSocket = (socketServer) => {
  io = socketServer;

  io.on("connection", (socket) => {
    socket.on("register", (userId) => {
      connectedUsers.set(userId.toString(), socket.id);

      for (const [id, socketId] of connectedUsers.entries()) {
      }
    });

    socket.on("disconnect", () => {
      for (const [userId, socketId] of connectedUsers.entries()) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          break;
        }
      }
    });
  });
};

export const sendNotificationToUser = (userId, notification) => {
  for (const [id, socketId] of connectedUsers.entries()) {
    console.log(`${id} => ${socketId}`);
  }

  const socketId = connectedUsers.get(userId.toString());

  if (!socketId) {
    return;
  }

  io.to(socketId).emit("notification", notification);
};
