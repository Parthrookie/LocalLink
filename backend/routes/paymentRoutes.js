import express from "express";
import { createOrder, verifyPayment } from "../controllers/paymentController.js";
import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

// Both routes require customer authentication
router.post("/create-order", protectUser, createOrder);
router.post("/verify", protectUser, verifyPayment);

export default router;