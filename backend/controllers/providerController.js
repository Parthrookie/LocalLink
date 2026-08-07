import Provider from "../models/Provider.js";
import Notification from "../models/Notification.js";
import {
  sendNotification,
  emitProviderUpdate,
  notifyAdminProviderUpdate,
} from "../socket/socket.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

// 🔧 NOTE: registerProvider has moved to providerAuthController.js as signupProvider,
// since account creation now IS the authentication step (providers set a password
// and get a token immediately, rather than registering a profile after logging in
// as a User). This file keeps the rest of the provider-profile-related actions.

export const getProviders = async (req, res) => {
  try {
    const { category, location, search } = req.query;

    let query = {
      status: "approved",
    };

    if (category && category !== "All") {
      query.category = category;
    }

    if (location) {
      query.location = {
        $regex: location,
        $options: "i",
      };
    }

    if (search) {
      query.name = {
        $regex: search,
        $options: "i",
      };
    }

    const providers = await Provider.find(query).select("-password");

    res.status(200).json(providers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllProviders = async (req, res) => {
  try {
    const providers = await Provider.find().select("-password");

    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const approveProvider = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    provider.status = "approved";
    provider.rejectionReason = "";

    provider.reviewHistory.push({
      action: "approved",
    });

    await provider.save();

    notifyAdminProviderUpdate();

    const notification = await Notification.create({
      recipient: provider._id,
      recipientModel: "Provider",
      title: "Application Approved",
      message:
        "Congratulations! Your provider account has been approved and is now visible to customers.",
      type: "provider_approved",
    });

    sendNotification(provider._id, "Provider", notification);

    emitProviderUpdate({
      providerId: provider._id,
      status: "approved",
    });

    res.json(provider);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rejectProvider = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Rejection reason is required.",
      });
    }

    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    provider.status = "rejected";
    provider.rejectionReason = reason.trim();

    provider.reviewHistory.push({
      action: "rejected",
      reason: reason.trim(),
    });

    await provider.save();
    notifyAdminProviderUpdate();

    const notification = await Notification.create({
      recipient: provider._id,
      recipientModel: "Provider",
      title: "Application Rejected",
      message: reason.trim(),
      type: "provider_rejected",
    });

    sendNotification(provider._id, "Provider", notification);

    emitProviderUpdate({
      providerId: provider._id,
      status: "rejected",
    });

    res.json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getProviderById = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id).select("-password");

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    res.status(200).json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Get the logged-in provider's own profile
// @route   GET /api/providers/my-provider
// @access  Private (Provider)
export const getMyProvider = async (req, res) => {
  try {
    // 🔧 FIX: req.provider is already the full Provider document (set by
    // protectProvider middleware), fetched directly by its own ID — no more
    // looking it up via a createdBy link to a separate User account.
    res.json(req.provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateProvider = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    // 🔧 FIX: ownership check now compares against req.provider._id directly,
    // since the logged-in account IS the provider — no createdBy indirection.
    if (provider._id.toString() !== req.provider._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to edit this provider",
      });
    }

    provider.name = req.body.name || provider.name;
    provider.category = req.body.category || provider.category;
    provider.location = req.body.location || provider.location;
    provider.phone = req.body.phone || provider.phone;
    provider.experience = req.body.experience || provider.experience;
    provider.description = req.body.description ?? provider.description;
    provider.skills = req.body.skills ?? provider.skills;

    if (req.files?.profilePhoto?.[0]) {
      const uploadedProfile = await uploadToCloudinary(
        req.files.profilePhoto[0].buffer,
        "locallink/providers/profile",
      );

      provider.profilePhoto = uploadedProfile.secure_url;
    }

    let remainingPhotos = [];

    if (req.body.existingShopPhotos) {
      try {
        remainingPhotos = JSON.parse(req.body.existingShopPhotos);
      } catch {
        remainingPhotos = [];
      }
    }

    // Upload newly selected photos
    let newPhotos = [];

    if (req.files?.shopPhotos?.length) {
      newPhotos = await Promise.all(
        req.files.shopPhotos.map(async (photo) => {
          const uploaded = await uploadToCloudinary(
            photo.buffer,
            "locallink/providers/shop",
          );

          return uploaded.secure_url;
        }),
      );
    }

    // Merge old + new
    provider.shopPhotos = [...remainingPhotos, ...newPhotos];

    const updatedProvider = await provider.save();

    emitProviderUpdate({
      providerId: provider._id,
      status: "pending",
    });
    res.status(200).json(updatedProvider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const submitProviderForReview = async (req, res) => {
  try {
    const provider = await Provider.findById(req.provider._id);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found.",
      });
    }

    if (provider.status !== "rejected") {
      return res.status(400).json({
        message: "Only rejected applications can be resubmitted.",
      });
    }

    provider.status = "pending";
    provider.rejectionReason = "";
    provider.resubmissionCount += 1;

    provider.reviewHistory.push({
      action: "resubmitted",
    });

    const updatedProvider = await provider.save();

    notifyAdminProviderUpdate();

    res.status(200).json(updatedProvider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
