import { Router } from "express";
import {
  gradeSubmission,
  listSubmissions,
  mySubmissions,
  submitAssessment,
} from "../controllers/submissionController.js";
import { authorize, protect } from "../middleware/auth.js";
import { uploadSubmissionFile } from "../middleware/upload.js";

const router = Router();

router.post("/", protect, authorize("student"), uploadSubmissionFile, submitAssessment);
router.get("/me", protect, authorize("student"), mySubmissions);
router.get("/", protect, authorize("teacher", "instructor"), listSubmissions);
router.put("/:id/grade", protect, authorize("teacher", "instructor"), gradeSubmission);

export default router;
