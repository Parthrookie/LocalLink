import express from "express";
import {
  registerProvider,
  getProviders,
   getProviderById,
   getMyProvider,
   updateProvider
} from "../controllers/providerController.js";

import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

// Only logged-in users can register as providers
router.post("/", protectUser, registerProvider);

// Anyone can view approved providers
router.get("/", getProviders);


router.get("/my-provider", protectUser, getMyProvider);
//Return provider by ID

router.get("/:id", getProviderById);

//Update Provider

router.put(
  "/:id",
  protectUser,
  updateProvider
);

export default router;