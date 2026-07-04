import express from "express";
import {
  createBooking,
  getProviderBookings,
  acceptBooking, // 💡 Updated from approveBooking to acceptBooking
  rejectBooking,
  getMyBookings,
  cancelBooking,
} from "../controllers/bookingController.js";
import { protectUser } from "../middleware/userAuthMiddleware.js"; // Using your official auth middleware

const router = express.Router();

// ==========================================
// CUSTOMER ROUTES
// ==========================================

// Create a booking
router.post("/", protectUser, createBooking);

// Get current logged-in user's bookings
router.get("/my-bookings", protectUser, getMyBookings);

// Cancel a booking
router.put("/:id/cancel", protectUser, cancelBooking);


// ==========================================
// PROVIDER ROUTES
// ==========================================

// Get bookings for the logged-in provider (Secure token-based route)
router.get("/provider", protectUser, getProviderBookings);

// Accept a booking
router.patch("/:id/accept", protectUser, acceptBooking);

// Reject a booking
router.patch("/:id/reject", protectUser, rejectBooking);


export default router;
