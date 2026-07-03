import express from "express";

import {
  getAllProviders,
  approveProvider,
  rejectProvider,
} from "../controllers/providerController.js";

const router = express.Router();

// Admin Dashboard Routes

router.get("/providers", getAllProviders);

router.put("/approve/:id", approveProvider);

router.put("/reject/:id", rejectProvider);

export default router;
