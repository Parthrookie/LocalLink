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

router.post("/", protectUser, createBooking);
router.get("/provider/:providerId", getProviderBookings);
router.put("/:id/approve", approveBooking);
router.get("/my-bookings", protectUser, getMyBookings);
router.put("/:id/reject", rejectBooking);
router.put(
  "/:id/cancel",
  protectUser,
  cancelBooking
);
export default router;
