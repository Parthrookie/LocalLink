import express from "express";
import { googleLogin } from "../controllers/googleAuthController.js";
import {
  signupUser,
  loginUser,
  
  getUserProfile,
} from "../controllers/userController.js";

import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

router.post("/signup", signupUser);

router.post("/login", loginUser);

router.post("/google", googleLogin);

router.get(
  "/profile",
  protectUser,
  getUserProfile
);

export default router;