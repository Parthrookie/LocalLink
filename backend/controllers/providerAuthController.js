import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Provider from "../models/Provider.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import NotificationService from "../services/notificationService.js";

const generateToken = (id) => {
  return jwt.sign({ id, role: "provider" }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// @desc    Register (sign up) a new provider account
// @route   POST /api/providers/signup
// @access  Public
export const signupProvider = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      category,
      location,
      phone,
      experience,
    } = req.body;

    if (!name || !email || !password || !category || !location || !phone || !experience) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be filled.",
      });
    }

    const existingProvider = await Provider.findOne({ email: email.toLowerCase() });
    if (existingProvider) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

   

let profilePhoto = "";

if (req.files?.profilePhoto?.[0]) {
  const uploadedProfile = await uploadToCloudinary(
    req.files.profilePhoto[0].buffer,
    "locallink/providers/profile",
  );

  profilePhoto = uploadedProfile.secure_url;
}

let shopPhotos = [];

if (req.files?.shopPhotos?.length) {
  shopPhotos = await Promise.all(
    req.files.shopPhotos.map(async (photo) => {
      const uploaded = await uploadToCloudinary(
        photo.buffer,
        "locallink/providers/shop",
      );

      return uploaded.secure_url;
    }),
  );
}


    let skills = [];
    if (req.body.skills) {
      try {
        skills = JSON.parse(req.body.skills);
      } catch {
        skills = [];
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const provider = await Provider.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      category,
      location,
      phone,
      experience,
      skills,
      profilePhoto,
      shopPhotos,
      description: req.body.description || "",
      status: "pending", // still goes through admin approval
    });

    await NotificationService.providerSubmitted(provider);

    res.status(201).json({
      success: true,
      message: "Provider account created. Your application is pending admin approval.",
      provider: {
        _id: provider._id,
        name: provider.name,
        email: provider.email,
        status: provider.status,
      },
      token: generateToken(provider._id),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Log in as a provider
// @route   POST /api/providers/login
// @access  Public
export const loginProvider = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const provider = await Provider.findOne({ email: email.toLowerCase() });

    if (!provider || !(await bcrypt.compare(password, provider.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    res.json({
      success: true,
      provider: {
        _id: provider._id,
        name: provider.name,
        email: provider.email,
        status: provider.status,
      },
      token: generateToken(provider._id),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get the logged-in provider's own profile
// @route   GET /api/providers/me
// @access  Private (Provider)
export const getProviderProfile = async (req, res) => {
  res.json(req.provider);
};
