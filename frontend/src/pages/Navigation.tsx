import { ListFilter, LogOut, Shield, User, UserPlus,Heart } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export function Navigation() {
  // Navigation for User Sign-UP and log-In

  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userInfo");
    navigate("/");
    window.location.reload();
  };
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");

  {
    !userInfo ? (
      <Link
        to="/login"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Get Started
      </Link>
    ) : (
      <>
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

        <button
          onClick={logout}
          className="flex items-center space-x-1 px-3 py-2 rounded-md text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </>
    );
  }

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
            {!userInfo ? (
              <Link
                to="/login"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Get Started
              </Link>
            ) : (
              <>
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

                <button
                  onClick={logout}
                  className="flex items-center space-x-1 px-3 py-2 rounded-md text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </>
            )}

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
                to="/register"
                className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                  isActive("/register")
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <UserPlus className="h-5 w-5" />
                <span>Register</span>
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
                Favorites 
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
          </div>
        </div>
      </div>
    </nav>
  );
}
