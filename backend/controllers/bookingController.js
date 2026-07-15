import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Provider from "../models/Provider.js";
import NotificationService from "../services/notificationService.js";

// ==========================================
// CUSTOMER CONTROLLERS
// ==========================================

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (Customer)
export const createBooking = async (req, res) => {
 

  try {
    const {
      providerId,
      phone,
      bookingDate,
      address,
      serviceName,
      description,
    } = req.body;

    if (!providerId || !mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: "A valid provider ID is required.",
      });
    }

    // booking.provider refs the Provider model directly now, so providerId should be
    // the Provider profile's own _id (not the underlying User _id). Confirm the profile
    // actually exists before creating the booking, so we don't silently create orphaned
    // bookings that will never show up on any provider's dashboard.
    const providerExists = await Provider.findById(providerId);
    if (!providerExists) {
      return res.status(404).json({
        success: false,
        message: "Provider not found.",
      });
    }

    // Prevent providers from booking their own service
if (providerExists.createdBy.toString() === req.user._id.toString()) {
  return res.status(400).json({
    success: false,
    message: "You cannot book your own service.",
  });
}

    const booking = await Booking.create({
      customer: req.user._id,
      provider: providerId,
      phone,
      bookingDate,
      address,
      serviceName,
      description,
      status: "Pending",
    });

    await booking.populate([
      {
        path: "customer",
        select: "name email",
      },
      {
        path: "provider",
        select: "name email category createdBy",
      },
    ]);

    await NotificationService.bookingRequested(booking);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all bookings for the logged-in customer
// @route   GET /api/bookings/my-bookings
// @access  Private (Customer)
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate("provider", "name category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Cancel a booking (customer side)
// @route   PUT /api/bookings/:id/cancel
// @access  Private (Customer)
export const cancelBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid booking ID." });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be cancelled",
      });
    }

    booking.status = "Cancelled";

    await booking.save();

    await booking.populate([
      {
        path: "customer",
        select: "name email",
      },
      {
        path: "provider",
        select: "name email createdBy",
      },
    ]);

    await NotificationService.bookingCancelled(booking);
    res.json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// PROVIDER CONTROLLERS
// ==========================================

// @desc    Get all bookings for the logged-in provider
// @route   GET /api/bookings/provider
// @access  Private (Provider)
export const getProviderBookings = async (req, res) => {
  try {
    // Find the Provider profile that belongs to this logged-in user.
    // This is the field that broke things last time: it's "createdBy", not "user".
    const providerProfile = await Provider.findOne({ createdBy: req.user._id });

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "No provider profile found for this account.",
      });
    }

    const bookings = await Booking.find({ provider: providerProfile._id })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Accept a booking
// @route   PATCH /api/bookings/:id/accept
// @access  Private (Provider)
export const acceptBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid booking ID." });
    }

    const providerProfile = await Provider.findOne({ createdBy: req.user._id });
    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "No provider profile found for this account.",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Ownership check — without this, any logged-in provider could accept/reject
    // any booking by guessing an ID, not just the ones assigned to them.
    if (booking.provider.toString() !== providerProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "This booking does not belong to your provider profile.",
      });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `This request is already ${booking.status} and can't be accepted again.`,
      });
    }

    booking.status = "Accepted";

    await booking.save();

    await booking.populate([
      {
        path: "customer",
        select: "name email",
      },
      {
        path: "provider",
        select: "name email",
      },
    ]);

    await NotificationService.bookingAccepted(booking);

    res.json({
      success: true,
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Reject a booking
// @route   PATCH /api/bookings/:id/reject
// @access  Private (Provider)
export const rejectBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid booking ID." });
    }

    const providerProfile = await Provider.findOne({ createdBy: req.user._id });
    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "No provider profile found for this account.",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    if (booking.provider.toString() !== providerProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "This booking does not belong to your provider profile.",
      });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `This request is already ${booking.status} and can't be rejected again.`,
      });
    }

    booking.status = "Rejected";

    await booking.save();

    await booking.populate([
      {
        path: "customer",
        select: "name email",
      },
      {
        path: "provider",
        select: "name email",
      },
    ]);

    await NotificationService.bookingRejected(booking);

    res.json({
      success: true,
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
