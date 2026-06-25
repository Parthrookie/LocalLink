import { Link } from "react-router-dom";
import type { User } from "../../types/profile";

interface UserInfoCardProps {
  user: User;
}

export default function UserInfoCard({
  user,
}: UserInfoCardProps) {
  return (
    <>
      <p>
        <strong>Name:</strong> {user.name}
      </p>

      <div className="mt-4">
        <Link
          to="/edit-provider"
          className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Edit Provider
        </Link>
      </div>

      <p>
        <strong>Email:</strong> {user.email}
      </p>

      {user.createdAt && (
        <p>
          <strong>Joined:</strong>{" "}
          {new Date(user.createdAt).toLocaleDateString()}
        </p>
      )}
    </>
  );
}