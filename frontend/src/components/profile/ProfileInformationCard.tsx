import { motion } from "framer-motion";
import { User as UserIcon, Mail, Phone, MapPin, FileText } from "lucide-react";
import type { User } from "../../types/profile";
import EditProfileButton from "./EditProfileButton";

interface ProfileInformationCardProps {
  user: User;
  onEdit: () => void;
}

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  placeholder: string;
}

function InfoRow({ icon, label, value, placeholder }: InfoRowProps) {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        {value ? (
          <p className="truncate text-sm font-semibold text-gray-900">
            {value}
          </p>
        ) : (
          <p className="text-sm italic text-gray-400">{placeholder}</p>
        )}
      </div>
    </div>
  );
}

export default function ProfileInformationCard({
  user,
  onEdit,
}: ProfileInformationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      whileHover={{ y: -2 }}
      className="relative overflow-hidden rounded-[20px] border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
    >
      {/* Decorative faded ID card illustration, bottom-right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 140"
        className="pointer-events-none absolute -bottom-4 -right-4 h-40 w-56 opacity-[0.05]"
        fill="none"
      >
        <rect
          x="4"
          y="4"
          width="192"
          height="132"
          rx="14"
          fill="none"
          stroke="#2563EB"
          strokeWidth="4"
        />
        <circle cx="55" cy="60" r="22" fill="#2563EB" />
        <rect x="20" y="92" width="70" height="8" rx="4" fill="#2563EB" />
        <rect x="110" y="34" width="66" height="8" rx="4" fill="#2563EB" />
        <rect x="110" y="52" width="66" height="8" rx="4" fill="#2563EB" />
        <rect x="110" y="70" width="46" height="8" rx="4" fill="#2563EB" />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">
          Profile Information
        </h2>

        <EditProfileButton onClick={onEdit} />
      </div>

      <div className="relative z-10 mt-2 divide-y divide-gray-100">
        <InfoRow
          icon={<UserIcon size={17} />}
          label="Full Name"
          value={user.name}
          placeholder="Not added yet"
        />
        <InfoRow
          icon={<Mail size={17} />}
          label="Email"
          value={user.email}
          placeholder="Not added yet"
        />
        <InfoRow
          icon={<Phone size={17} />}
          label="Phone"
          value={user.phone}
          placeholder="Not added yet"
        />
        <InfoRow
          icon={<MapPin size={17} />}
          label="Location"
          value={user.location}
          placeholder="Not added yet"
        />
        <InfoRow
          icon={<FileText size={17} />}
          label="Bio"
          value={user.bio}
          placeholder="No bio added yet"
        />
      </div>
    </motion.div>
  );
}
