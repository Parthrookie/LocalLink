import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },

    serviceName: {
      type: String,
      required: true,
    },

    description: {
      type: String,
    },

    address: {
      type: String,
      required: true,
    },

    bookingDate: {
      type: Date,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Rejected",
        "Completed",
        "Cancelled",
      ],
      default: "Pending",
    },

        // Add inside bookingSchema in backend/models/Booking.js:
    amount: {
      type: Number,
      default: 199, // Visiting/booking fee (e.g., ₹199)
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Cash on Delivery"],
      default: "Pending",
    },

    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },
    
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Booking", bookingSchema);