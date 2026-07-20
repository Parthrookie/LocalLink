import mongoose from "mongoose";

const providerSchema = new mongoose.Schema(
  {
    name: {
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

    email: {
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

    businessHours: {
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

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Provider", providerSchema);
