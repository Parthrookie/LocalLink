import Notification from "../models/Notification.js";

class NotificationRepository {
  static async create({
    recipient,
    recipientModel,
    title,
    message,
    type,
    link = "",
    metadata = {},
  }) {
    return Notification.create({
      recipient,
      recipientModel,
      title,
      message,
      type,
      link,
      metadata,
    });
  }

  static async getByRecipient(recipient, recipientModel) {
    return Notification.find({
      recipient,
      recipientModel,
    }).sort({
      createdAt: -1,
    });
  }

  static async markAsRead(id, recipient, recipientModel) {
    return Notification.findOneAndUpdate(
      {
        _id: id,
        recipient,
        recipientModel,
      },
      {
        isRead: true,
      },
      {
        new: true,
      },
    );
  }

  static async markAllAsRead(recipient, recipientModel) {
    return Notification.updateMany(
      {
        recipient,
        recipientModel,
        isRead: false,
      },
      {
        isRead: true,
      },
    );
  }
}

export default NotificationRepository;
