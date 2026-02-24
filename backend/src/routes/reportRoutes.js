import { Router } from "express";
import {
  dashboardDetails,
  courseReport,
  dashboardSummary,
  shareCourseReportToInstructors,
  studentProgress,
} from "../controllers/reportController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/dashboard", protect, authorize("teacher", "instructor"), dashboardSummary);
router.get("/dashboard-details", protect, authorize("teacher", "instructor"), dashboardDetails);
router.get("/student/me", protect, authorize("student"), studentProgress);
router.get("/student/:studentId", protect, authorize("teacher", "instructor"), studentProgress);
router.get("/course/:courseId", protect, authorize("teacher", "instructor"), courseReport);
router.post("/course/:courseId/share", protect, authorize("teacher", "instructor"), shareCourseReportToInstructors);

export default router;
