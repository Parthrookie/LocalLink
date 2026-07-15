// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import userRoutes from "./routes/userRoutes.js";
// import providerRoutes from "./routes/providerRoutes.js";
// import adminRoutes from "./routes/adminRoutes.js";
// import reviewRoutes from "./routes/reviewRoutes.js";
// import connectDB from "./config/db.js";
// import favoriteRoutes from "./routes/favoriteRoutes.js";
// import { protectUser } from "./middleware/userAuthMiddleware.js";
// import bookingRoutes from "./routes/bookingRoutes.js";
// import otpRoutes from "./routes/otpRoutes.js";
// import cloudinary from "./config/cloudinary.js";
// import notificationRoutes from "./routes/notificationRoutes.js";

// dotenv.config();

// connectDB();

// const app = express();

// app.use(cors());
// app.use(express.json());

// app.get("/", (req, res) => {
//   res.send("LocalLink API Running");
// });

// // Provider Routes
// app.use("/api/providers", providerRoutes);

// // Admin Routes
// app.use("/api/admin", adminRoutes);

// // Customer Review Routes
// app.use("/api/reviews", reviewRoutes);

// // To Save Favorite Provider
// app.use("/api/favorites", favoriteRoutes);

// // For Booking Slot
// app.use("/api/bookings", bookingRoutes);

// // OTP Routes
// app.use("/api/otp", otpRoutes);

// // User Authentication Route
// app.use("/api/users", userRoutes);

// // Notification Route
// app.use("/api/notifications", notificationRoutes);

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import userRoutes from "./routes/userRoutes.js";
import providerRoutes from "./routes/providerRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import connectDB from "./config/db.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import otpRoutes from "./routes/otpRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

import { initializeSocket } from "./socket/socket.js";

dotenv.config();

connectDB();

const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("LocalLink API Running");
});

// Provider Routes
app.use("/api/providers", providerRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

// Customer Review Routes
app.use("/api/reviews", reviewRoutes);

// Favorite Routes
app.use("/api/favorites", favoriteRoutes);

// Booking Routes
app.use("/api/bookings", bookingRoutes);

// OTP Routes
app.use("/api/otp", otpRoutes);

// User Routes
app.use("/api/users", userRoutes);

// Notification Routes
app.use("/api/notifications", notificationRoutes);

// ----------------------------
// Socket.IO
// ----------------------------

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

initializeSocket(io);

// ----------------------------

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});