import { Router } from "express";
import { getProfile, listUsers, updateProfile } from "../controllers/userController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfile);
router.get("/", protect, authorize("teacher", "instructor"), listUsers);

export default router;
