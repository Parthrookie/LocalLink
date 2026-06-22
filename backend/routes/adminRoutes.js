import express from "express";

import {
  getAllProviders,
  approveProvider,
  rejectProvider,
} from "../controllers/providerController.js";

import { adminLogin } from "../controllers/adminAuthController.js";
import protectAdmin from "../middleware/authMiddleware.js";

const router = express.Router();


// Admin Login
router.post("/login", adminLogin);

// Protected Admin Routes
router.get("/providers", protectAdmin, getAllProviders);

router.put("/approve/:id", protectAdmin, approveProvider);

router.put("/reject/:id", protectAdmin, rejectProvider);

export default router;