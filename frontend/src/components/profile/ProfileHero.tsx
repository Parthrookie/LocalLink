import { motion } from "framer-motion";
import { BadgeCheck, Phone, MapPin } from "lucide-react";
import type { User, Provider } from "../../types/profile";
import ProfileAvatar from "./ProfileAvatar";
import LogoutButton from "./LogoutButton";

interface ProfileHeroProps {
  user: User;
  provider: Provider | null;
  onEditProfile: () => void;
  onAvatarSelected: (file: File) => void;
  onLogout: () => void;
  avatarUploading?: boolean;
}

export default function ProfileHero({
  user,
  provider,
  onEditProfile,
  onAvatarSelected,
  onLogout,
  avatarUploading = false,
}: ProfileHeroProps) {
  const isProvider = Boolean(provider);
  const roleLabel = isProvider ? "Provider" : "Customer";

  // A customer is treated as verified by default; a provider is verified once approved.
  const isVerified = isProvider ? provider?.status === "approved" : true;

  const phone = user.phone || provider?.phone || "";
  const location = user.location || provider?.location || "";
  const bio =
    user.bio ||
    (isProvider
      ? "Growing my business, one happy customer at a time."
      : "Glad to have you back on LocalLink — book trusted local services in just a few taps.");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative min-h-[300px] w-full overflow-hidden rounded-[20px] border border-blue-100/60 bg-gradient-to-br from-sky-100 via-blue-50 to-white p-6 shadow-md sm:p-8"
    >
      {/* Decorative faded city illustration, bottom-right only, purely decorative */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        className="pointer-events-none absolute -bottom-4 -right-4 h-[200px] w-[300px] opacity-[0.07] sm:h-[240px] sm:w-[360px]"
        fill="none"
      >
        <rect x="230" y="90" width="40" height="210" fill="#2563EB" />
        <rect x="280" y="60" width="34" height="240" fill="#2563EB" />
        <rect x="150" y="130" width="46" height="170" fill="#2563EB" />
        <rect x="320" y="110" width="30" height="190" fill="#2563EB" />
        <rect x="80" y="160" width="50" height="140" fill="#2563EB" />
        <circle cx="300" cy="40" r="18" fill="#2563EB" />
      </svg>

      {/* Logout — top-right corner, ~24px inset. Hidden on mobile; moves inline below profile info there. */}
      <div className="absolute right-6 top-6 z-20 hidden sm:block">
        <LogoutButton onLogout={onLogout} />
      </div>

      <div className="relative z-10 flex h-full flex-col gap-8 lg:flex-row lg:items-center">
        {/* LEFT SECTION */}
        <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-start">
          <ProfileAvatar
            name={user.name}
            photoUrl={user.avatar}
            size={140}
            editable
            uploading={avatarUploading}
            onPhotoSelected={onAvatarSelected}
          />

          {/* Identity */}
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <p className="text-sm font-medium text-blue-600/80">
              Welcome back,
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[32px] font-bold leading-tight text-gray-900 sm:text-[36px]">
                {user.name}
              </h1>

              {isVerified && (
                <BadgeCheck
                  size={22}
                  className="shrink-0 fill-blue-600 text-white"
                  aria-label="Verified"
                />
              )}
            </div>

            <span className="w-fit rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {roleLabel}
            </span>

            <p className="max-w-md text-sm text-gray-600">{bio}</p>

            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <Phone size={15} className="text-blue-600" />
                {phone || "Not added yet"}
              </span>

              <span className="hidden h-4 w-px bg-gray-300 sm:block" />

              <span className="flex items-center gap-1.5">
                <MapPin size={15} className="text-blue-600" />
                {location || "Not added yet"}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
                onClick={onEditProfile}
                className="rounded-xl border border-blue-600 bg-white px-5 py-2.5 text-sm font-semibold text-blue-600 shadow-sm hover:bg-blue-50"
              >
                Edit Profile
              </motion.button>

              <div className="sm:hidden">
                <LogoutButton onLogout={onLogout} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SECTION — intentionally empty / decorative only */}
        <div className="hidden flex-1 lg:block" aria-hidden="true" />
      </div>
    </motion.div>
  );
}
