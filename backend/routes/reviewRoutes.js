import express from "express";
import {
  addReview,
  getProviderReviews,
} from "../controllers/reviewController.js";
import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

router.get("/provider/:providerId", getProviderReviews);

router.post("/", protectUser, addReview);

export default router;
