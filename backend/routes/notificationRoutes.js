import express from "express";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notificationController.js";

import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

// Get all notifications for the logged-in user
router.get("/", protectUser, getNotifications);

// Mark a single notification as read
router.patch("/:id/read", protectUser, markNotificationAsRead);

// Mark all notifications as read
router.patch("/read-all", protectUser, markAllNotificationsAsRead);

export default router;