import jwt from "jsonwebtoken";
import Provider from "../models/Provider.js";

export const protectProvider = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "provider") {
      return res.status(403).json({
        message: "Provider access only",
      });
    }

    const provider = await Provider.findById(decoded.id).select("-password");

    if (!provider) {
      return res.status(401).json({
        message: "Provider not found",
      });
    }

    req.provider = provider;

    next();
  } catch (error) {
    res.status(401).json({
      message: "Provider not authorized",
    });
  }
};