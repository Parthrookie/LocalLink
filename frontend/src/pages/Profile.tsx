import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { User } from "../types/profile";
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
import { useAuth } from "../Context/AuthContext";

export function Profile() {
  const navigate = useNavigate();

  const { user, token, updateUser, logout } = useAuth();

  const [isResubmitting, setIsResubmitting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleAvatarSelected = async (file: File) => {
    setIsAvatarUploading(true);

    try {
      const form = new FormData();
      form.append("avatar", file);

      const response = await fetch("http://localhost:5000/api/users/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: form,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update photo");
      }

      updateUser(data);
      showSuccess("Profile photo updated");
    } catch (error: any) {
      showError(error.message || "Failed to update photo");
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const handleProfileSaved = (updatedUser: User) => {
    if (!updatedUser._id) {
      return;
    }

    updateUser({
      ...updatedUser,
      _id: updatedUser._id,
      email: updatedUser.email || user?.email || "",
      role: user?.role || "user",
    });
  };

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
  } = useMyBookings();

  const handleResubmit = async () => {
    try {
      setIsResubmitting(true);

      const response = await fetch(
        "http://localhost:5000/api/providers/my-provider/resubmit",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      showSuccess("Application submitted for review successfully.");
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
            provider={null}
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
          provider={null}
          onSaved={handleProfileSaved}
        />
      )}
    </div>
  );
}
