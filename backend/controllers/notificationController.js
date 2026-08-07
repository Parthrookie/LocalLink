import NotificationRepository from "../services/notificationRepository.js";

// ==========================================
// Get all notifications
// GET /api/notifications
// ==========================================
export const getNotifications = async (req, res) => {
  try {
    const notifications = await NotificationRepository.getByRecipient(
      req.account._id,
      req.account.type,
    );

    res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// Mark one notification as read
// PATCH /api/notifications/:id/read
// ==========================================
export const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await NotificationRepository.markAsRead(
      req.params.id,
      req.account._id,
      req.account.type,
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// Mark all notifications as read
// PATCH /api/notifications/read-all
// ==========================================
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await NotificationRepository.markAllAsRead(
      req.account._id,
      req.account.type,
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
