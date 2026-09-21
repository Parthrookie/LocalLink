import Razorpay from "razorpay";
import razorpayInstance from "../config/razorpay.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";

// @desc    Create a new Razorpay Order
// @route   POST /api/payments/create-order
// @access  Private (Customer)
export const createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Verify booking belongs to logged-in customer
    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const amountInPaise = Math.round((booking.amount || 199) * 100); // 1 INR = 100 paise

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: `rcpt_${booking._id.toString().slice(-10)}`,
    };

    const order = await razorpayInstance.orders.create(options);

    // Record payment intent in database
    await Payment.create({
      booking: booking._id,
      customer: req.user._id,
      provider: booking.provider,
      orderId: order.id,
      amount: booking.amount || 199,
      status: "created",
    });

    res.status(200).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Razorpay createOrder error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Razorpay payment signature
// @route   POST /api/payments/verify
// @access  Private (Customer)
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return res.status(400).json({ success: false, message: "Missing payment verification parameters" });
    }

    // Razorpay built-in signature verification (NO crypto import needed)
    const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const isValidSignature = Razorpay.validateWebhookSignature(
      payload,
      razorpay_signature,
      process.env.RAZORPAY_KEY_SECRET
    );

    if (!isValidSignature) {
      await Payment.findOneAndUpdate(
        { orderId: razorpay_order_id },
        { status: "failed" }
      );
      return res.status(400).json({ success: false, message: "Invalid payment signature" });
    }

    // Signature verified successfully
    const payment = await Payment.findOneAndUpdate(
      { orderId: razorpay_order_id },
      { paymentId: razorpay_payment_id, status: "success" },
      { new: true }
    );

    const updatedBooking = await Booking.findByIdAndUpdate(
      bookingId,
      {
        paymentStatus: "Paid",
        paymentId: payment._id,
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Razorpay verifyPayment error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};