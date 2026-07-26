import mongoose from "mongoose";

const providerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    // 🔧 NEW: Providers now authenticate directly with their own credentials —
    // no more linking to a User account via createdBy.
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    profilePhoto: {
      type: String,
      default: "",
    },

    shopPhotos: {
      type: [String],
      default: [],
    },

    experience: {
      type: String,
      required: true,
    },

    skills: {
      type: [String],
      default: [],
    },

    description: {
      type: String,
      default: "",
    },

    rating: {
      type: Number,
      default: 0,
    },

    reviewCount: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    reviewHistory: [
      {
        action: {
          type: String,
          enum: ["approved", "rejected", "resubmitted"],
          required: true,
        },
        reason: {
          type: String,
          default: "",
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    resubmissionCount: {
      type: Number,
      default: 0,
    },

    // 🔧 REMOVED: createdBy (no longer linked to a User account).
    // Providers are now their own standalone account type, same pattern as Admin.
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Provider", providerSchema);