import express from "express";
import {
  getProviders,
  getAllProviders,
  getProviderById,
  getMyProvider,
  updateProvider,
  submitProviderForReview,
} from "../controllers/providerController.js";

import {
  signupProvider,
  loginProvider,
  getProviderProfile,
} from "../controllers/providerAuthController.js";

import { protectProvider } from "../middleware/providerAuthMiddleware.js";
import upload from "../config/multer.js";

const router = express.Router();

// ==========================================
// PROVIDER AUTH (public — no login required)
// ==========================================

// 🔧 NEW: Provider signup replaces the old POST "/" (registerProvider), since
// creating a provider account now IS the signup step — no existing User login
// required beforehand.
router.post(
  "/signup",
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "shopPhotos", maxCount: 5 },
  ]),
  signupProvider,
);

router.post("/login", loginProvider);

// ==========================================
// PUBLIC PROVIDER BROWSING
// ==========================================

// Anyone can view approved providers
router.get("/", getProviders);

// Admin/internal use — consider protecting this with protectAdmin if it isn't already
router.get("/all", getAllProviders);

// ==========================================
// PROVIDER-ONLY ROUTES (require provider login)
// ==========================================

router.get("/my-provider", protectProvider, getMyProvider);
router.get("/me", protectProvider, getProviderProfile);

router.put(
  "/my-provider/resubmit",
  protectProvider,
  submitProviderForReview,
);

// Return provider by ID (public — for customers viewing a provider's page)
router.get("/:id", getProviderById);

// Update provider profile
router.put(
  "/:id",
  protectProvider,
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "shopPhoto", maxCount: 1 },
  ]),
  updateProvider,
);

export default router;