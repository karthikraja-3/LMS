import { Router } from "express";
import {
  courseVideoProgress,
  createContent,
  listContentByCourse,
  markVideoViewed,
  updateContent,
  deleteContent,
} from "../controllers/contentController.js";
import { authorize, protect } from "../middleware/auth.js";
import { uploadContentFile } from "../middleware/upload.js";

const router = Router();

router.get("/course/:courseId", protect, listContentByCourse);
router.get("/course/:courseId/progress", protect, authorize("teacher", "instructor"), courseVideoProgress);
router.post("/", protect, authorize("instructor", "teacher"), uploadContentFile, createContent);
router.put("/:id", protect, authorize("instructor", "teacher"), updateContent);
router.delete("/:id", protect, authorize("instructor", "teacher"), deleteContent);
router.post("/:id/view", protect, authorize("student"), markVideoViewed);

export default router;
