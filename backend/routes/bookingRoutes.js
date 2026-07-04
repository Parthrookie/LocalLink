import express from "express";
import {
  createBooking,
  getProviderBookings,
  approveBooking,
  rejectBooking,
  getMyBookings,
  cancelBooking,
} from "../controllers/bookingController.js";
import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

// Create a booking
router.post("/", protectUser, createBooking);

// Get bookings for a provider
router.get("/provider/:providerId", getProviderBookings);

// Approve a booking
router.put("/:id/approve", approveBooking);

// Get current logged-in user's bookings
router.get("/my-bookings", protectUser, getMyBookings);

// Reject a booking
router.put("/:id/reject", rejectBooking);

// Cancel a booking
router.put("/:id/cancel", protectUser, cancelBooking);

export default router;