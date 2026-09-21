import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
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
    orderId: {
      type: String, // Razorpay Order ID (e.g., order_xxxx)
      required: true,
    },
    paymentId: {
      type: String, // Razorpay Payment ID (e.g., pay_xxxx)
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    status: {
      type: String,
      enum: ["created", "success", "failed"],
      default: "created",
    },
    paymentMethod: {
      type: String,
      default: "Online",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);