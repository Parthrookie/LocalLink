import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigation } from "./pages/Navigation";
import { HomePage } from "./pages/Home";
import { ServiceListing } from "./pages/ServiceListing";
import { ProviderRegistration } from "./pages/ProviderRegistration";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Signup } from "./pages/Signup";
import { Login } from "./pages/Login";
import { ProviderLogin } from "./pages/ProviderLogin";
import { Profile } from "./pages/Profile";
import UserProtectedRoute from "./components/UserProtectedRoute";
import GuestRoute from "./pages/GuestRoute";
import ProviderDetails from "./pages/ProviderDetails";
import MyFavorites from "./pages/MyFavorites";
import EditProvider from "./pages/EditProvider";
import BookingHistory from "./pages/BookingHistory";
import ProviderDashboard from "./pages/ProviderDashboard";
// @ts-ignore: importing a JS module without a declaration file
import MyBookings from "./pages/MyBookings";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />

        <Routes>
          {/* Home */}
          <Route path="/" element={<HomePage />} />

          {/* Services */}
          <Route
            path="/services"
            element={
              <UserProtectedRoute>
                <ServiceListing />
              </UserProtectedRoute>
            }
          />

          {/* Provider Registration */}
          {/* Public, standalone signup (creates its own account with
              email/password) — no longer requires an existing User login. */}
          <Route
            path="/register"
            element={<ProviderRegistration />}
          />

          {/* Admin Dashboard (No Login Required) */}
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          {/* User Login */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />

          {/* Provider Login */}
          <Route
            path="/provider-login"
            element={<ProviderLogin />}
          />

          {/* User Signup */}
          <Route
            path="/signup"
            element={
              <GuestRoute>
                <Signup />
              </GuestRoute>
            }
          />

          {/* User Profile */}
          <Route
            path="/profile"
            element={
              <UserProtectedRoute>
                <Profile />
              </UserProtectedRoute>
            }
          />

          {/* Provider Details */}
          <Route
            path="/providers/:id"
            element={<ProviderDetails />}
          />

          {/* Favorites */}
          <Route
            path="/favorites"
            element={<MyFavorites />}
          />

          {/* Edit Provider */}
          <Route
            path="/edit-provider"
            element={
              <UserProtectedRoute>
                <EditProvider />
              </UserProtectedRoute>
            }
          />
          {/* Admin Login
          <Route path="/admin" element={<AdminLogin />} /> */}

          {/* Booking History */}
          <Route
            path="/booking-history"
            element={<BookingHistory />}
          />

          {/* My Bookings */}
          <Route
            path="/my-bookings"
            element={<MyBookings />}
          />

          {/* Provider Dashboard */}
          <Route
            path="/provider-requests"
            element={<ProviderDashboard />}
          />
        </Routes>
      </div>
    </Router>
  );
}