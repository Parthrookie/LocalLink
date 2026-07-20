import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};


//Sign-Up API For User
export const signupUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
       role: user.role,
      token: generateToken(user._id),
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Log- In API for user

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user =
      await User.findOne({ email });

    if (
      user &&
      (await bcrypt.compare(
        password,
        user.password
      ))
    ) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
         role: user.role,
        token: generateToken(user._id),
        
      });
    } else {
      res.status(401).json({
        message: "Invalid credentials",
      });
    }

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getUserProfile =
  async (req, res) => {
    res.json(req.user);
};

// Update the logged-in user's own profile (Customer or Provider account holder)
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.phone = req.body.phone ?? user.phone;
    user.bio = req.body.bio ?? user.bio;
    user.address = req.body.address ?? user.address;
    user.location = req.body.location ?? user.location;

    if (req.files?.avatar?.[0]) {
      const uploadedAvatar = await uploadToCloudinary(
        req.files.avatar[0].buffer,
        "locallink/users/avatar",
      );

      user.avatar = uploadedAvatar.secure_url;
    }

    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      bio: updatedUser.bio,
      address: updatedUser.address,
      location: updatedUser.location,
      avatar: updatedUser.avatar,
      createdAt: updatedUser.createdAt,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};