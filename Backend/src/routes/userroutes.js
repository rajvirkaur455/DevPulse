
import express from "express";
import authMiddleware from "../middleware/authmiddleware.js";

import {
  getProfile,
  updateProfile,
  updateSettings,
} from "../controllers/usercontroller.js";

const router = express.Router();

router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.put("/settings", authMiddleware, updateSettings);

export default router;
