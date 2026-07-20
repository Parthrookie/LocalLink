

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { User, Provider } from "../types/profile";
import { profileStyles } from "../styles/profile";
import UserInfoCard from "../components/profile/UserInfoCard";
import ProfileHero from "../components/profile/ProfileHero";
import ProfileInformationCard from "../components/profile/ProfileInformationCard";
import QuickActionsCard from "../components/profile/QuickActionsCard";
import RecentBookingsCard from "../components/profile/RecentBookingsCard";
import PendingBookingsCard from "../components/profile/PendingBookingsCard";
import EditProfileModal from "../components/profile/EditProfileModal";
import { useMyBookings } from "../hooks/useMyBookings";
import { showSuccess, showError } from "../utils/toast";

export function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [provider, setProvider] = useState<Provider | null>(null);
  const [isResubmitting, setIsResubmitting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userInfo");
    navigate("/");
    window.location.reload();
  };

  const handleAvatarSelected = async (file: File) => {
    setIsAvatarUploading(true);

    try {
      const form = new FormData();
      form.append("avatar", file);

      const response = await fetch(
        "http://localhost:5000/api/users/profile",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
          body: form,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update photo");
      }

      setUser(data);
      showSuccess("Profile photo updated");
    } catch (error: any) {
      showError(error.message || "Failed to update photo");
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const handleProfileSaved = (
    updatedUser: User,
    updatedProvider: Provider | null,
  ) => {
    setUser(updatedUser);
    if (updatedProvider) {
      setProvider(updatedProvider);
    }
  };

  const fetchProvider = async () => {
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

  useEffect(() => {
    fetchProvider();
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

  const { bookings, loading: bookingsLoading, error: bookingsError } =
    useMyBookings();

  const handleResubmit = async () => {
    try {
      setIsResubmitting(true);

      const response = await fetch(
        "http://localhost:5000/api/providers/my-provider/resubmit",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      showSuccess("Application submitted for review successfully.");

      await fetchProvider();
    } catch (error: any) {
      showError(error.message);
    } finally {
      setIsResubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className={profileStyles.page}>
        {user && (
          <ProfileHero
            user={user}
            provider={provider}
            onEditProfile={() => setIsEditModalOpen(true)}
            onAvatarSelected={handleAvatarSelected}
            onLogout={handleLogout}
            avatarUploading={isAvatarUploading}
          />
        )}

        {user ? (
          <div className="space-y-6 mt-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <ProfileInformationCard
                  user={user}
                  onEdit={() => setIsEditModalOpen(true)}
                />
              </div>
              <div className="lg:col-span-2">
                <QuickActionsCard />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <RecentBookingsCard
                bookings={bookings}
                loading={bookingsLoading}
                error={bookingsError}
              />
              <PendingBookingsCard
                bookings={bookings}
                loading={bookingsLoading}
                error={bookingsError}
              />
            </div>

            <UserInfoCard user={user} />

          {provider && (
            <div className={profileStyles.section}>
              <h2 className="text-xl font-semibold mb-4">
                Provider Application
              </h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Status</span>

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      provider.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : provider.status === "pending"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {provider.status.charAt(0).toUpperCase() +
                      provider.status.slice(1)}
                  </span>
                </div>

                {provider.status === "rejected" &&
                  provider.rejectionReason && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                      <h3 className="font-medium text-red-700">
                        Rejection Reason
                      </h3>

                      <p className="mt-2 text-sm text-red-600">
                        {provider.rejectionReason}
                      </p>

                      <p className="mt-4 text-sm text-gray-700">
                        You can edit your application and submit it again for
                        review.
                      </p>

                      <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                          to="/edit-provider"
                          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                        >
                          Edit Application
                        </Link>

                        <button
                          onClick={handleResubmit}
                          disabled={isResubmitting}
                          className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                          {isResubmitting
                            ? "Submitting..."
                            : "Submit for Review Again"}
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )}
          </div>
        ) : (
          <p className="mt-6">Loading...</p>
        )}
      </div>

      {user && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={user}
          provider={provider}
          onSaved={handleProfileSaved}
        />
      )}
    </div>
  );
}