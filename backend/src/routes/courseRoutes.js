import { Router } from "express";
import {
  createCourse,
  enrollCourse,
  listCourses,
  myEnrollments,
  updateCourse,
} from "../controllers/courseController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, listCourses);
router.post("/", protect, authorize("instructor"), createCourse);
router.put("/:id", protect, authorize("teacher", "instructor"), updateCourse);
router.post("/enroll", protect, authorize("student"), enrollCourse);
router.get("/enrollments/me", protect, authorize("student"), myEnrollments);

export default router;
