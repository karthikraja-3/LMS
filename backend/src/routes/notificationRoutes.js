import { Router } from "express";
import {
  sendFlashAlertToStudents,
  generateDeadlineReminders,
  markAsRead,
  myNotifications,
  sendTestNotificationEmail,
} from "../controllers/notificationController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/me", protect, myNotifications);
router.put("/:id/read", protect, markAsRead);
router.post("/generate-reminders", protect, authorize("teacher", "instructor"), generateDeadlineReminders);
router.post("/test-email", protect, authorize("teacher", "instructor"), sendTestNotificationEmail);
router.post("/flash-alert", protect, authorize("instructor"), sendFlashAlertToStudents);

export default router;
