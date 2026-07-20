import Provider from "../models/Provider.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
// import {
//   sendProviderSubmittedEmail,
//   sendProviderApprovedEmail,
//   sendProviderRejectedEmail,
//   sendProviderResubmittedEmail,
// } from "../utils/email/providerEmails.js";

import NotificationService from "../services/notificationService.js";

export const registerProvider = async (req, res) => {
  try {
    let profilePhoto = "";

    if (req.files?.profilePhoto?.[0]) {
      const uploadedProfile = await uploadToCloudinary(
        req.files.profilePhoto[0].buffer,
        "locallink/providers/profile",
      );

      profilePhoto = uploadedProfile.secure_url;
    }

    let shopPhotos = [];

    if (req.files?.shopPhotos) {
      const uploadedPhotos = await Promise.all(
        req.files.shopPhotos.map((file) =>
          uploadToCloudinary(file.buffer, "locallink/providers/shop"),
        ),
      );
      

      shopPhotos = uploadedPhotos.map((photo) => photo.secure_url);
    }

    let skills = [];

    if (req.body.skills) {
      skills = JSON.parse(req.body.skills);
    }

    const provider = await Provider.create({
      ...req.body,
      skills,
      profilePhoto,
      shopPhotos,
      createdBy: req.user._id,
    });

// try {
//   await sendProviderSubmittedEmail(provider);
// } catch (error) {
//   console.error(
//     "Failed to send provider registration email:",
//     error.message,
//   );
// }

await NotificationService.providerSubmitted(provider);

    res.status(201).json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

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

    const providers = await Provider.find(query);

    res.status(200).json(providers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllProviders = async (req, res) => {
  try {
    const providers = await Provider.find();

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

//     try {
//   await sendProviderApprovedEmail(provider);
// } catch (error) {
//   console.error(
//     "Failed to send provider approval email:",
//     error.message,
//   );
// }

await NotificationService.providerApproved(provider);

    res.json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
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

//     try {
//   await sendProviderRejectedEmail(
//     provider,
//     reason.trim(),
//   );
// } catch (error) {
//   console.error(
//     "Failed to send provider rejection email:",
//     error.message,
//   );
// }
await NotificationService.providerRejected(
  provider,
  reason.trim(),
);

    res.json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getProviderById = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);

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

export const getMyProvider = async (req, res) => {
  try {
    const provider = await Provider.findOne({
      createdBy: req.user._id,
    });

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    res.json(provider);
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

    if (provider.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to edit this provider",
      });
    }
    provider.name = req.body.name || provider.name;

    provider.category = req.body.category || provider.category;

    provider.location = req.body.location || provider.location;

    provider.phone = req.body.phone || provider.phone;

    provider.email = req.body.email || provider.email;

    provider.experience = req.body.experience || provider.experience;

    provider.description = req.body.description ?? provider.description;

    provider.businessHours = req.body.businessHours ?? provider.businessHours;

    provider.skills = req.body.skills ?? provider.skills;

    // Update profile photo
    if (req.files?.profilePhoto?.[0]) {
      const uploadedProfile = await uploadToCloudinary(
        req.files.profilePhoto[0].buffer,
        "locallink/providers/profile",
      );

      provider.profilePhoto = uploadedProfile.secure_url;
    }

    // Update shop gallery
    if (req.files?.shopPhotos?.length) {
      const uploadedPhotos = await Promise.all(
        req.files.shopPhotos.map((file) =>
          uploadToCloudinary(file.buffer, "locallink/providers/shop"),
        ),
      );

      const shopPhotos = uploadedPhotos.map((photo) => photo.secure_url);

      provider.shopPhotos = shopPhotos;
    }

    const updatedProvider = await provider.save();

    res.status(200).json(updatedProvider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const submitProviderForReview = async (req, res) => {
  try {
    const provider = await Provider.findOne({
      createdBy: req.user._id,
    });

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

//     try {
//   await sendProviderResubmittedEmail(updatedProvider);
// } catch (error) {
//   console.error(
//     "Failed to send provider resubmission email:",
//     error.message,
//   );
// }

await NotificationService.providerResubmitted(updatedProvider);

    res.status(200).json(updatedProvider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};