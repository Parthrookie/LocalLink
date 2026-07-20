import express from "express";
import { googleLogin } from "../controllers/googleAuthController.js";
import {
  signupUser,
  loginUser,
  
  getUserProfile,
  updateUserProfile,
} from "../controllers/userController.js";

import { protectUser } from "../middleware/userAuthMiddleware.js";
import upload from "../config/multer.js";

const router = express.Router();

router.post("/signup", signupUser);

router.post("/login", loginUser);

router.post("/google", googleLogin);

router.get(
  "/profile",
  protectUser,
  getUserProfile
);

router.put(
  "/profile",
  protectUser,
  upload.fields([{ name: "avatar", maxCount: 1 }]),
  updateUserProfile
);

export default router;