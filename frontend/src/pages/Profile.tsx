// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import type { User, Provider } from "../types/profile";
// import { profileStyles } from "../styles/profile";
// import UserInfoCard from "../components/profile/UserInfoCard";
// import { History, ClipboardList } from "lucide-react";

// export function Profile() {
//   const [user, setUser] = useState<User | null>(null);
//   const [provider, setProvider] = useState<Provider | null>(null);

//   useEffect(() => {
//     const fetchMyProvider = async () => {
//       try {
//         const response = await fetch(
//           "http://localhost:5000/api/providers/my-provider",
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("userToken")}`,
//             },
//           },
//         );

//         if (!response.ok) return;

//         const data = await response.json();
//         setProvider(data);
//       } catch (error) {
//         console.error(error);
//       }
//     };

//     fetchMyProvider();
//   }, []);

//   useEffect(() => {
//     const fetchProfile = async () => {
//       try {
//         const response = await fetch(
//           "http://localhost:5000/api/users/profile",
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("userToken")}`,
//             },
//           },
//         );

//         const data = await response.json();
//         setUser(data);
//       } catch (error) {
//         console.error(error);
//       }
//     };

//     fetchProfile();
//   }, []);

//   return (
//     <div className={profileStyles.page}>
//       <h1 className="text-3xl font-bold text-blue-700">My Profile</h1>
//       <p className="text-gray-500 mt-1">
//         Manage your account and bookings
//       </p>
      
//       {user ? (
//         <div className="space-y-3">
//           <UserInfoCard user={user} />

// {provider && (
//   <div className={profileStyles.section}>
//     <h2 className="text-xl font-semibold mb-4">
//       Provider Application
//     </h2>

//     <div className="space-y-3">
//       <div className="flex items-center justify-between">
//         <span className="text-gray-600">Status</span>

//         <span
//           className={`rounded-full px-3 py-1 text-sm font-semibold ${
//             provider.status === "approved"
//               ? "bg-green-100 text-green-700"
//               : provider.status === "pending"
//                 ? "bg-orange-100 text-orange-700"
//                 : "bg-red-100 text-red-700"
//           }`}
//         >
//           {provider.status.charAt(0).toUpperCase() +
//             provider.status.slice(1)}
//         </span>
//       </div>

//       {provider.status === "rejected" &&
//         provider.rejectionReason && (
//           <div className="rounded-lg border border-red-200 bg-red-50 p-4">
//             <h3 className="font-medium text-red-700">
//               Rejection Reason
//             </h3>

//             <p className="mt-2 text-sm text-red-600">
//               {provider.rejectionReason}
//             </p>
//           </div>
//         )}
//     </div>
//   </div>
// )}

//           <div className={profileStyles.section}>
//             <h2 className="text-xl font-semibold mb-4">
//               Quick Actions
//             </h2>

//             <div className={profileStyles.actionContainer}>
//               {/* Added My Bookings Link */}
//               <Link
//                 to="/my-bookings"
//                 className="bg-blue-600 text-white px-4 py-2 rounded flex items-center justify-between shadow hover:bg-blue-700 transition"
//               >
//                 <span>📅 My Bookings</span>
//                 <span>→</span>
//               </Link>

//               <Link
//                 to="/booking-history"
//                 className={profileStyles.actionCard}
//               >
//                 <span>📖 My Booking History</span>
//                 <span>→</span>
//               </Link>

//               {provider && (
//                 <Link
//                   to="/provider-requests"
//                   className={profileStyles.actionCard}
//                 >
//                   <span>📋 Provider Requests</span>
//                   <span>→</span>
//                 </Link>
//               )}

//               <Link
//                 to="/edit-provider"
//                 className={profileStyles.actionCard}
//               >
//                 <span>✏️ Edit Provider Details</span>
//                 <span>→</span>
//               </Link>
//             </div>
//           </div>
//         </div>
//       ) : (
//         <p>Loading...</p>
//       )}
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { User, Provider } from "../types/profile";
import { profileStyles } from "../styles/profile";
import UserInfoCard from "../components/profile/UserInfoCard";
import { showSuccess, showError } from "../utils/toast";

export function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [provider, setProvider] = useState<Provider | null>(null);
  const [isResubmitting, setIsResubmitting] = useState(false);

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
    <div className={profileStyles.page}>
      <h1 className="text-3xl font-bold text-blue-700">My Profile</h1>

      <p className="text-gray-500 mt-1">
        Manage your account and bookings
      </p>

      {user ? (
        <div className="space-y-3">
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

          <div className={profileStyles.section}>
            <h2 className="text-xl font-semibold mb-4">
              Quick Actions
            </h2>

            <div className={profileStyles.actionContainer}>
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