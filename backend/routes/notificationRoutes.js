import express from "express";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notificationController.js";

import { protectNotification } from "../middleware/notificationAuthMiddleware.js";

const router = express.Router();

// Get all notifications
router.get("/", protectNotification, getNotifications);

// Mark one notification as read
router.patch("/:id/read", protectNotification, markNotificationAsRead);

// Mark all notifications as read
router.patch("/read-all", protectNotification, markAllNotificationsAsRead);

export default router;
