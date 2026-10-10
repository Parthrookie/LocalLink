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
    // await transporter.sendMail({
    //   from: `"LocalLink" <${process.env.EMAIL_USER}>`,
    //   to: email,
    //   subject: "LocalLink Email Verification",
    //   html: `
    //     <h2>Email Verification</h2>
    //     <p>Your verification code is:</p>

    //     <h1>${otp}</h1>

    //     <p>This OTP is valid for 5 minutes.</p>
    //   `,
    // });

    await transporter.sendMail({
  from: `"LocalLink" <${process.env.EMAIL_USER}>`,
  to: email,
  subject: "Your LocalLink verification code",
  text: `Your LocalLink verification code is ${otp}. This code expires in 3 minutes. If you did not request this code, you can safely ignore this email.`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 30px;">
      <h2 style="margin-bottom: 10px;">LocalLink</h2>

      <p>Hi,</p>

      <p>
        Use the verification code below to verify your email address:
      </p>

      <div style="
        font-size: 32px;
        font-weight: bold;
        letter-spacing: 8px;
        text-align: center;
        padding: 20px;
        margin: 20px 0;
        background: #f5f5f5;
      ">
        ${otp}
      </div>

      <p>
        This code will expire in <strong>3 minutes</strong>.
      </p>

      <p>
        If you didn't request this code, you can safely ignore this email.
      </p>

      <p>
        — LocalLink Team
      </p>
    </div>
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