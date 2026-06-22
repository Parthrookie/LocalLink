import express from "express";
import { addFavorite , removeFavorite,getUserFavorites} from "../controllers/favoriteController.js";
import { protectUser } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

router.post("/", protectUser, addFavorite);
router.delete(
  "/:providerId",
  protectUser,
  removeFavorite
);

router.get(
  "/my-favorites",
  protectUser,
  getUserFavorites
);

router.post("/", protectUser, addFavorite);

router.delete(
  "/:providerId",
  protectUser,
  removeFavorite
);

router.get(
  "/my-favorites",
  protectUser,
  getUserFavorites
);


export default router;