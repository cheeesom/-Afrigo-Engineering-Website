import express from "express";

import protectAdmin from "../middleware/authMiddleware.js";

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controller/notificationController.js";

const router = express.Router();

router.get("/", protectAdmin, getNotifications);

router.get("/unread-count", protectAdmin, getUnreadCount);

router.patch("/read-all", protectAdmin, markAllNotificationsAsRead);

router.patch("/:id/read", protectAdmin, markNotificationAsRead);

export default router;
