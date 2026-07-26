import { ListFilter, LogOut, Shield, User, Heart, LayoutDashboard } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import NotificationBell from "../components/NotificationBell";

export function Navigation() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
  const navigate = useNavigate();

  // 🔧 NEW: Provider is a fully separate account type now, with its own
  // token/info in localStorage. The nav needs to check both to know who's
  // actually logged in — previously it only ever checked userInfo, so a
  // logged-in provider looked identical to a logged-out visitor here.
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
  const providerInfo = JSON.parse(localStorage.getItem("providerInfo") || "null");
  const isLoggedIn = Boolean(userInfo) || Boolean(providerInfo);

  const logoutUser = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userInfo");
    navigate("/");
    window.location.reload();
  };

  const logoutProvider = () => {
    localStorage.removeItem("providerToken");
    localStorage.removeItem("providerInfo");
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">LocalLink</span>
            </Link>
          </div>

          <div className="flex space-x-4">
            {/* 🔧 FIX: only show "Get Started" when NEITHER account type is
                logged in (was previously only checking userInfo). */}
            {!isLoggedIn && (
              <Link
                to="/login"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Get Started
              </Link>
            )}

            {/* ===== Customer-only nav items ===== */}
            {userInfo && (
              <Link
                to="/services"
                className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                  isActive("/services")
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <ListFilter className="h-5 w-5" />
                <span>Services</span>
              </Link>
            )}

            {userInfo && (
              <Link
                to="/favorites"
                className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                  isActive("/favorites")
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Heart className="h-5 w-5" />
                <span>Favorites</span>
              </Link>
            )}

            {userInfo && <NotificationBell />}

            {userInfo && (
              <Link
                to="/profile"
                className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                  isActive("/profile")
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <User className="h-5 w-5" />
                <span>Profile</span>
              </Link>
            )}

            {userInfo?.role === "admin" && (
              <Link
                to="/admin"
                className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                  isActive("/admin")
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Shield className="h-5 w-5" />
                <span>Admin</span>
              </Link>
            )}

            {userInfo && (
              <button
                onClick={logoutUser}
                className="flex items-center space-x-1 px-3 py-2 rounded-md text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            )}

            {/* ===== Provider-only nav items ===== */}
            {providerInfo && (
              <Link
                to="/provider-requests"
                className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                  isActive("/provider-requests")
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <LayoutDashboard className="h-5 w-5" />
                <span>Dashboard</span>
              </Link>
            )}

            {providerInfo && (
              <button
                onClick={logoutProvider}
                className="flex items-center space-x-1 px-3 py-2 rounded-md text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}