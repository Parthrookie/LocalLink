import express from "express";
import {
  createBooking,
  getProviderBookings,
  acceptBooking,
  rejectBooking,
  getMyBookings,
  cancelBooking,
} from "../controllers/bookingController.js";
import { protectUser } from "../middleware/userAuthMiddleware.js";
import { protectProvider } from "../middleware/providerAuthMiddleware.js";

const router = express.Router();

// ==========================================
// CUSTOMER ROUTES (require User login)
// ==========================================

router.post("/", protectUser, createBooking);
router.get("/my-bookings", protectUser, getMyBookings);
router.put("/:id/cancel", protectUser, cancelBooking);

// ==========================================
// PROVIDER ROUTES (require Provider login — 🔧 CHANGED from protectUser)
// ==========================================

router.get("/provider", protectProvider, getProviderBookings);
router.patch("/:id/accept", protectProvider, acceptBooking);
router.patch("/:id/reject", protectProvider, rejectBooking);

export default router;