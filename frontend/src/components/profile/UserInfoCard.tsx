import { User, Mail, Calendar } from "lucide-react";
import type { User as UserType } from "../../types/profile";

interface UserInfoCardProps {
  user: UserType;
}

export default function UserInfoCard({
  user,
}: UserInfoCardProps) {
  return (
    <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
      <h2 className="text-xl font-semibold mb-4">
        Account Information
      </h2>

      <div className="space-y-3">
        <p className="flex items-center gap-3">
          <User size={18} />
          <span>{user.name}</span>
        </p>

        <p className="flex items-center gap-3">
          <Mail size={18} />
          <span>{user.email}</span>
        </p>

        {user.createdAt && (
          <p className="flex items-center gap-3">
            <Calendar size={18} />
            <span>
              Joined{" "}
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}