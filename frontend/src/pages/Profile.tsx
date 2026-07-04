import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { User, Provider } from "../types/profile";
import { profileStyles } from "../styles/profile";
import UserInfoCard from "../components/profile/UserInfoCard";
import { History, ClipboardList } from "lucide-react";

export function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [provider, setProvider] = useState<Provider | null>(null);

  useEffect(() => {
    const fetchMyProvider = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/providers/my-provider",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          },
        );

        if (!response.ok) return;

        const data = await response.json();
        setProvider(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchMyProvider();
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/users/profile",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          },
        );

        const data = await response.json();
        setUser(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div className={profileStyles.page}>
      <h1 className="text-3xl font-bold text-blue-700">My Profile</h1>
      <p className="text-gray-500 mt-1">
        Manage your account and bookings
      </p>
      
      {user ? (
        <div className="space-y-3">
          <UserInfoCard user={user} />

          <div className={profileStyles.section}>
            <h2 className="text-xl font-semibold mb-4">
              Quick Actions
            </h2>

            <div className={profileStyles.actionContainer}>
              {/* Added My Bookings Link */}
              <Link
                to="/my-bookings"
                className="bg-blue-600 text-white px-4 py-2 rounded flex items-center justify-between shadow hover:bg-blue-700 transition"
              >
                <span>📅 My Bookings</span>
                <span>→</span>
              </Link>

              <Link
                to="/booking-history"
                className={profileStyles.actionCard}
              >
                <span>📖 My Booking History</span>
                <span>→</span>
              </Link>

              {provider && (
                <Link
                  to="/provider-requests"
                  className={profileStyles.actionCard}
                >
                  <span>📋 Provider Requests</span>
                  <span>→</span>
                </Link>
              )}

              <Link
                to="/edit-provider"
                className={profileStyles.actionCard}
              >
                <span>✏️ Edit Provider Details</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}