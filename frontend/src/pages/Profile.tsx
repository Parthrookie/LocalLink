import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { User, Provider } from "../types/profile";
import UserInfoCard from "../components/profile/UserInfoCard";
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
    <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-lg shadow">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>

      {user ? (
        <div className="space-y-3">
          <UserInfoCard user={user} />
          <div className="mt-6 border-t pt-4">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>

            <div className="flex flex-col gap-3">
              <Link
                to="/booking-history"
                className="bg-blue-600 text-white px-4 py-2 rounded text-center"
              >
                My Booking History
              </Link>

              {provider && (
                <Link
                  to="/provider-requests"
                  className="bg-green-600 text-white px-4 py-2 rounded text-center"
                >
                  Provider Requests
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}
