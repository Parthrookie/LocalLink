import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigation } from "./pages/Navigation";
import { HomePage } from "./pages/Home";
import { ServiceListing } from "./pages/ServiceListing";
import { ProviderRegistration } from "./pages/ProviderRegistration";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Signup } from "./pages/Signup";
import AdminLogin from "./pages/AdminLogin";
import ProtectedRoute from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import { Profile } from "./pages/Profile";
import UserProtectedRoute from "./components/UserProtectedRoute";
import GuestRoute from "./pages/GuestRoute";
import ProviderDetails from "./pages/ProviderDetails";
import MyFavorites from "./pages/MyFavorites";
import EditProvider from "./pages/EditProvider";
import BookingHistory from "./pages/BookingHistory";
import ProviderRequests from "./pages/ProviderRequests";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/services"
            element={
              <UserProtectedRoute>
                <ServiceListing />
              </UserProtectedRoute>
            }
          />
          <Route
            path="/register"
            element={
              <UserProtectedRoute>
                <ProviderRegistration />
              </UserProtectedRoute>
            }
          />

          {/* Admin Login */}
          <Route path="/admin" element={<AdminLogin />} />

          {/* Protected Dashboard */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />

          <Route
            path="/signup"
            element={
              <GuestRoute>
                <Signup />
              </GuestRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <UserProtectedRoute>
                <Profile />
              </UserProtectedRoute>
            }
          />

          {/* ProviderDetails */}
          <Route path="/providers/:id" element={<ProviderDetails />} />

          {/* Favorites Provider */}
          <Route path="/favorites" element={<MyFavorites />} />

          {/* Edit Provider */}
          <Route
            path="/edit-provider"
            element={
              <UserProtectedRoute>
                <EditProvider />
              </UserProtectedRoute>
            }
          />
          {/* Booking History */}
          <Route path="/booking-history" element={<BookingHistory />} />

          {/* Provider-Request */}
          <Route
  path="/provider-requests"
  element={<ProviderRequests />}
/>
        </Routes>
      </div>
    </Router>
  );
}
