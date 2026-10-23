import express from "express";
import {
  registerUser,
  loginUser,
  demoLogin,
  updateProfile,
  updatePassword,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/demo", demoLogin);
router.put("/profile", requireAuth, updateProfile);
router.put("/password", requireAuth, updatePassword);

export default router;