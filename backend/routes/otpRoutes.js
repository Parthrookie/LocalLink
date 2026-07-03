import express from "express";
import { sendOtp, verifyOtp } from "../controllers/otpController.js";

const router = express.Router();

// Send Email OTP
router.post("/send", sendOtp);
router.post("/verify", verifyOtp);
export default router;
