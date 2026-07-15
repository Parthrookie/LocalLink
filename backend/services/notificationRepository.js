// import Notification from "../models/Notification.js";

// class NotificationRepository {
//   static async create({
//     recipient,
//     title,
//     message,
//     type,
//     link = "",
//     metadata = {},
//   }) {
//     return Notification.create({
//       recipient,
//       title,
//       message,
//       type,
//       link,
//       metadata,
//     });
//   }
// }

// export default NotificationRepository;


import Notification from "../models/Notification.js";

class NotificationRepository {
  static async create({
    recipient,
    title,
    message,
    type,
    link = "",
    metadata = {},
  }) {

 console.log("Creating notification:", {
    recipient,
    title,
    message,
    type,
  });

    return Notification.create({
      recipient,
      title,
      message,
      type,
      link,
      metadata,
    });
  }

  static async getByRecipient(recipient) {
    return Notification.find({ recipient }).sort({
      createdAt: -1,
    });
  }

  static async markAsRead(id, recipient) {
    return Notification.findOneAndUpdate(
      {
        _id: id,
        recipient,
      },
      {
        isRead: true,
      },
      {
        new: true,
      },
    );
  }

  static async markAllAsRead(recipient) {
    return Notification.updateMany(
      {
        recipient,
        isRead: false,
      },
      {
        isRead: true,
      },
    );
  }
}

export default NotificationRepository;
