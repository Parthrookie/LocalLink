const connectedAccounts = new Map();

let io;

export const initializeSocket = (socketServer) => {
  io = socketServer;

  io.on("connection", (socket) => {
    socket.on("register", ({ id, type }) => {
      if (!type) return;

      if (type === "Admin") {
        connectedAccounts.set("Admin", socket.id);
        return;
      }

      if (!id) return;

      const accountKey = `${type}_${id}`;

      connectedAccounts.set(accountKey, socket.id);
    });

    socket.on("disconnect", () => {
      for (const [accountKey, socketId] of connectedAccounts.entries()) {
        if (socketId === socket.id) {
          connectedAccounts.delete(accountKey);

          break;
        }
      }
    });
  });
};

export const sendNotification = (recipientId, recipientModel, notification) => {
  const accountKey = `${recipientModel}_${recipientId}`;

  const socketId = connectedAccounts.get(accountKey);

  if (!socketId) {
    return;
  }

  io.to(socketId).emit("notification", notification);
};

export const emitProviderUpdate = (data) => {
  if (!io) return;

  io.emit("provider_updated", data);
};

export const notifyAdminProviderUpdate = () => {
  const socketId = connectedAccounts.get("Admin");

  if (!socketId) return;

  io.to(socketId).emit("provider_updated");
};
