import Favorite from "../models/Favorite.js";

export const addFavorite = async (req, res) => {
  try {
    const existingFavorite = await Favorite.findOne({
      user: req.user._id,
      provider: req.body.providerId,
    });

    if (existingFavorite) {
      return res.status(400).json({
        message: "Provider already saved",
      });
    }

    const favorite = await Favorite.create({
      user: req.user._id,
      provider: req.body.providerId,
    });

    res.status(201).json(favorite);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const removeFavorite = async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      user: req.user._id,
      provider: req.params.providerId,
    });

    if (!favorite) {
      return res.status(404).json({
        message: "Favorite not found",
      });
    }

    res.status(200).json({
      message: "Favorite removed",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getUserFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({
      user: req.user._id,
    }).populate("provider");

    res.status(200).json(favorites);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};