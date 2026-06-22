import express from "express";
import {
  registerProvider,
  getProviders,
   getProviderById,
} from "../controllers/providerController.js";

import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

// Only logged-in users can register as providers
router.post("/", protectUser, registerProvider);

// Anyone can view approved providers
router.get("/", getProviders);

//Return provider by ID

router.get("/:id", getProviderById);

export default router;