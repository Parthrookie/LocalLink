import { useEffect, useState } from "react";

interface User {
  name: string;
  email: string;
  createdAt?: string;
}

export function Profile() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/users/profile",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(
                "userToken"
              )}`,
            },
          }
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
      <h1 className="text-3xl font-bold mb-6">
        My Profile
      </h1>

      {user ? (
        <div className="space-y-3">
          <p>
            <strong>Name:</strong> {user.name}
          </p>

          <p>
            <strong>Email:</strong> {user.email}
          </p>

          {user.createdAt && (
            <p>
              <strong>Joined:</strong>{" "}
              {new Date(
                user.createdAt
              ).toLocaleDateString()}
            </p>
          )}
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}