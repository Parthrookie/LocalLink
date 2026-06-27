import Otp from "../models/Otp.js";
import transporter from "../config/mailer.js";
import crypto from "crypto";

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    // Generate 6-digit OTP
   const otp = crypto.randomInt(100000, 1000000).toString();

    // Delete previous OTP for this email
    await Otp.deleteMany({ email });

    // Save new OTP (valid for 5 minutes)
    await Otp.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 3 * 60 * 1000),
    });

    // Send Email
    await transporter.sendMail({
      from: `"LocalLink" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "LocalLink Email Verification",
      html: `
        <h2>Email Verification</h2>
        <p>Your verification code is:</p>

        <h1>${otp}</h1>

        <p>This OTP is valid for 5 minutes.</p>
      `,
    });

    res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const otpRecord = await Otp.findOne({ email });

    if (!otpRecord) {
      return res.status(404).json({
        success: false,
        message: "OTP not found",
      });
    }

    if (otpRecord.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: "OTP has expired",
      });
    }

    if (otpRecord.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // Delete OTP after successful verification
    await Otp.deleteOne({ _id: otpRecord._id });

    res.json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};