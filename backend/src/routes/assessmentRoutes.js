import { Router } from "express";
import {
  createAssessment,
  listAssessments,
  updateAssessment,
} from "../controllers/assessmentController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, listAssessments);
router.post("/", protect, authorize("instructor", "teacher"), createAssessment);
router.put("/:id", protect, authorize("instructor", "teacher"), updateAssessment);

export default router;
