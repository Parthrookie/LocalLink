import Booking from "../models/Booking.js";

// @desc    Create a new booking (Updated to match required schema validation)
// @route   POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    // 1. Destructure the exact fields required by your Mongoose schema
    const { providerId, phone, bookingDate, address, serviceName } = req.body;

    // 2. Map them directly to your schema validation requirements
    const booking = await Booking.create({
      customer: req.user._id, // Schema requires 'customer', not 'user'
      provider: providerId,
      phone,
      bookingDate,
      address,
      serviceName,
    });

    res.status(201).json({
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Get all bookings for the logged-in user
// @route   GET /api/bookings/my-bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user._id, // Updated to match schema key 'customer'
    })
      .populate("provider", "name category")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Get all bookings for a specific provider
// @route   GET /api/bookings/provider/:providerId
export const getProviderBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      provider: req.params.providerId,
    })
      .populate("customer", "name email") // Populating 'customer' instead of 'user' to follow schema rules
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Approve a booking
// @route   PUT /api/bookings/:id/approve
export const approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    booking.status = "approved";
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Reject a booking
// @route   PUT /api/bookings/:id/reject
export const rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    booking.status = "rejected";
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Cancel a booking (User side)
// @route   PUT /api/bookings/:id/cancel
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    // Checking 'customer' instead of 'user' to remain aligned with schema rules
    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be cancelled",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};