import express from "express";
import {
  registerProvider,
  getProviders,
  getProviderById,
  getMyProvider,
  updateProvider,
  submitProviderForReview,
} from "../controllers/providerController.js";

import { protectUser } from "../middleware/userAuthMiddleware.js";
import upload from "../config/multer.js";

import transporter from "../config/mailer.js";
const router = express.Router();

router.get("/test-email", async (req, res) => {
  try {
    const info = await transporter.sendMail({
      from: `"LocalLink" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: "LocalLink Email Test",
      text: "Congratulations! Nodemailer is working successfully.",
    });

    res.json({
      success: true,
      message: "Email sent successfully!",
      messageId: info.messageId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Only logged-in users can register as providers

router.post(
  "/",
  protectUser,
  upload.fields([
    {
      name: "profilePhoto",
      maxCount: 1,
    },
    {
      name: "shopPhotos",
      maxCount: 5,
    },
  ]),
  registerProvider,
);

// Anyone can view approved providers
router.get("/", getProviders);

router.get("/my-provider", protectUser, getMyProvider);

router.put(
  "/my-provider/resubmit",
  protectUser,
  submitProviderForReview,
);


//Return provider by ID

router.get("/:id", getProviderById);

//Update Provider

router.put(
  "/:id",
  protectUser,
  upload.fields([
    {
      name: "profilePhoto",
      maxCount: 1,
    },
    {
      name: "shopPhotos",
      maxCount: 5,
    },
  ]),
  updateProvider,
);

export default router;
