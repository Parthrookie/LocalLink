import Review from "../models/Review.js";
import Provider from "../models/Provider.js";

export const addReview = async (req, res) => {
  try {
    const { providerId, rating, comment } = req.body;

    const existingReview = await Review.findOne({
      provider: providerId,
      user: req.user._id,
    });

    if (existingReview) {
      return res.status(400).json({
        message: "You have already reviewed this provider",
      });
    }

    const review = await Review.create({
      provider: providerId,
      user: req.user._id,
      rating,
      comment,
    });

    const reviews = await Review.find({
      provider: providerId,
    });

    const reviewCount = reviews.length;

    const averageRating =
      reviews.reduce(
        (acc, item) => acc + item.rating,
        0
      ) / reviewCount;


     

    const updatedProvider =
  await Provider.findByIdAndUpdate(
    providerId,
    {
      rating: averageRating,
      reviewCount,
    },
    {
      new: true,
    }
  );



    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getProviderReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      provider: req.params.providerId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
