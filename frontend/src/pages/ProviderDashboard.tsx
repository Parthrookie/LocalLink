import { useEffect, useRef, useState } from "react";
import {
  Camera,
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  FileText,
  Calendar,
  Star,
  RotateCcw,
  Briefcase,
  Hourglass,
} from "lucide-react";
import { showSuccess, showError } from "../utils/toast";
import { useAuth } from "../Context/AuthContext";
import EditProviderModal from "../components/profile/EditProviderModal";

interface BookingCustomer {
  _id: string;
  name?: string;
}

interface Booking {
  _id: string;
  customer?: BookingCustomer;
  serviceName?: string;
  bookingDate: string;
  status: "Pending" | "Accepted" | "Rejected" | "Completed" | "Cancelled";
}

const API_URL = "http://localhost:5000/api";
const POLL_INTERVAL_MS = 5000;

const statusBadgeStyles: Record<Booking["status"], string> = {
  Pending: "bg-amber-100 text-amber-700",
  Accepted: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
  Completed: "bg-blue-100 text-blue-700",
  Cancelled: "bg-gray-100 text-gray-700",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ProviderDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [resubmitting, setResubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { provider, providerToken, updateProvider } = useAuth();
  const isMounted = useRef(true);

  const fetchMyProvider = async () => {
    try {
      const response = await fetch(`${API_URL}/providers/my-provider`, {
        headers: { Authorization: `Bearer ${providerToken}` },
      });

      if (!response.ok) return;

      const data = await response.json();
      if (isMounted.current) {
        updateProvider(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchBookings = async (isBackgroundRefresh = false) => {
    try {
      const response = await fetch(`${API_URL}/bookings/provider`, {
        headers: { Authorization: `Bearer ${providerToken}` },
      });

      const data = await response.json();
      if (!isMounted.current) return;

      if (data.success) setBookings(data.bookings);
    } catch (error) {
      if (!isBackgroundRefresh) console.error(error);
    }
  };

  useEffect(() => {
    isMounted.current = true;
    fetchMyProvider();
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!provider?._id) return;
    fetchBookings(false);
    const interval = setInterval(() => fetchBookings(true), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [provider?._id]);

  const handleAvatarSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file || !provider) return;

    setAvatarUploading(true);
    try {
      const form = new FormData();
      form.append("profilePhoto", file);

      const response = await fetch(`${API_URL}/providers/${provider._id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${providerToken}` },
        body: form,
      });

      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Failed to update photo");

      updateProvider(data);
      showSuccess("Profile photo updated");
    } catch (error: any) {
      showError(error.message || "Failed to update photo");
    } finally {
      setAvatarUploading(false);
    }
  };

  const approveBooking = async (id: string) => {
    if (actioningId) return;
    setActioningId(id);
    try {
      const response = await fetch(`${API_URL}/bookings/${id}/accept`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${providerToken}` },
      });
      const data = await response.json();
      if (!data.success) {
        showError(data.message || "Failed to approve booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: "Accepted" } : b)),
      );
      showSuccess("Booking approved successfully.");
    } catch (error) {
      showError("Failed to approve booking.");
    } finally {
      setActioningId(null);
    }
  };

  const rejectBookingAction = async (id: string) => {
    if (actioningId) return;
    setActioningId(id);
    try {
      const response = await fetch(`${API_URL}/bookings/${id}/reject`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${providerToken}` },
      });
      const data = await response.json();
      if (!data.success) {
        showError(data.message || "Failed to reject booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: "Rejected" } : b)),
      );
      showSuccess("Booking rejected successfully.");
    } catch (error) {
      showError("Failed to reject booking.");
    } finally {
      setActioningId(null);
    }
  };

  const handleResubmit = async () => {
    setResubmitting(true);
    try {
      const response = await fetch(
        `${API_URL}/providers/my-provider/resubmit`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${providerToken}` },
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to resubmit.");
      updateProvider(data);
      showSuccess("Resubmitted for review.");
    } catch (error: any) {
      showError(error.message || "Failed to resubmit for review.");
    } finally {
      setResubmitting(false);
    }
  };

  if (!provider) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const recentBookings = bookings.slice(0, 4);

  const statusBadgeColor =
    provider.status === "approved"
      ? "bg-green-100 text-green-700"
      : provider.status === "pending"
        ? "bg-amber-100 text-amber-700"
        : "bg-red-100 text-red-700";

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
          <div className="flex items-start justify-between relative z-10">
            <div className="flex gap-5">
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-sm">
                  {provider.profilePhoto ? (
                    <img
                      src={provider.profilePhoto}
                      alt={provider.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-blue-600">
                      {getInitials(provider.name)}
                    </span>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1.5 shadow-md cursor-pointer hover:bg-blue-700 transition">
                  <Camera size={14} className="text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarSelected}
                    className="hidden"
                    disabled={avatarUploading}
                  />
                </label>
              </div>

              <div>
                <p className="text-blue-600 text-sm font-medium">
                  Welcome back,
                </p>
                <h1 className="text-3xl font-bold text-gray-900 mt-0.5">
                  {provider.name}
                </h1>
                <span
                  className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${statusBadgeColor}`}
                >
                  {provider.status === "approved"
                    ? "Provider"
                    : provider.status === "pending"
                      ? "Pending Approval"
                      : "Application Rejected"}
                </span>
                <p className="text-gray-600 mt-3 max-w-md">
                  {provider.status === "approved"
                    ? "You're live on LocalLink — manage your service requests below."
                    : provider.status === "pending"
                      ? "Your application is being reviewed by our team."
                      : "Your application needs attention before you can go live."}
                </p>

                <div className="flex items-center gap-2 mt-4 text-gray-600 text-sm">
                  <Phone size={15} className="text-blue-500" />
                  {provider.phone}
                </div>
                <div className="flex items-center gap-2 mt-1 text-gray-600 text-sm">
                  <MapPin size={15} className="text-blue-500" />
                  {provider.location}
                </div>

                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="inline-block mt-4 bg-white border border-gray-200 rounded-lg px-5 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 shadow-sm"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Rejection banner */}
        {provider.status === "rejected" && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
            <h3 className="font-semibold text-red-700">Rejection Reason</h3>
            <p className="mt-1 text-sm text-red-600">
              {provider.rejectionReason || "No reason provided."}
            </p>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white text-sm font-medium hover:bg-blue-700"
              >
                Edit Application
              </button>
              <button
                onClick={handleResubmit}
                disabled={resubmitting}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white text-sm font-medium hover:bg-green-700 disabled:bg-gray-400"
              >
                <RotateCcw size={14} />
                {resubmitting ? "Submitting..." : "Submit for Review Again"}
              </button>
            </div>
          </div>
        )}

        {/* Profile Information + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-6">
          <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Profile Information
              </h2>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                Edit
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              <div className="flex items-center gap-3 py-3">
                <div className="bg-blue-50 rounded-full p-2">
                  <UserIcon size={16} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Full Name</div>
                  <div className="font-semibold text-gray-900">
                    {provider.name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 py-3">
                <div className="bg-blue-50 rounded-full p-2">
                  <Mail size={16} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Email</div>
                  <div className="font-semibold text-gray-900">
                    {provider.email}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 py-3">
                <div className="bg-blue-50 rounded-full p-2">
                  <Phone size={16} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Phone</div>
                  <div className="font-semibold text-gray-900">
                    {provider.phone}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 py-3">
                <div className="bg-blue-50 rounded-full p-2">
                  <MapPin size={16} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Location</div>
                  <div className="font-semibold text-gray-900">
                    {provider.location}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 py-3">
                <div className="bg-blue-50 rounded-full p-2">
                  <Briefcase size={16} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">
                    Category / Experience
                  </div>
                  <div className="font-semibold text-gray-900">
                    {provider.category ?? "-"} · {provider.experience ?? "-"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 py-3">
                <div className="bg-blue-50 rounded-full p-2">
                  <FileText size={16} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Bio</div>
                  <div className="font-semibold text-gray-900">
                    {provider.description || "No bio added yet"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Quick Actions
            </h2>

            <div className="flex flex-col gap-2">
              <a
                href="#bookings"
                className="flex items-center gap-3 py-3 px-2 rounded-lg hover:bg-gray-50 transition"
              >
                <div className="bg-blue-50 rounded-full p-2">
                  <Calendar size={16} className="text-blue-600" />
                </div>
                <span className="font-semibold text-gray-800 flex-1">
                  Service Requests
                </span>
                {pendingCount > 0 && (
                  <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </a>

              <button
                onClick={() => setIsEditModalOpen(true)}
                className="flex items-center gap-3 py-3 px-2 rounded-lg hover:bg-gray-50 transition text-left"
              >
                <div className="bg-blue-50 rounded-full p-2">
                  <UserIcon size={16} className="text-blue-600" />
                </div>
                <span className="font-semibold text-gray-800">
                  Edit Profile
                </span>
              </button>

              <div className="flex items-center gap-3 py-3 px-2 rounded-lg">
                <div className="bg-blue-50 rounded-full p-2">
                  <Star size={16} className="text-blue-600" />
                </div>
                <span className="font-semibold text-gray-800 flex-1">
                  Rating
                </span>
                <span className="text-sm text-gray-600">
                  {(provider.rating ?? 0).toFixed(1)} (
                  {provider.reviewCount ?? 0})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bookings */}
        <div
          id="bookings"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6"
        >
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Recent Requests
              </h2>
            </div>

            {recentBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <Hourglass size={28} className="mb-2" />
                <p className="text-sm">No requests yet.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {recentBookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="flex items-center justify-between border border-gray-100 rounded-xl px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-50 rounded-full p-2">
                        <Briefcase size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">
                          {booking.serviceName || "Service Booking"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {booking.customer?.name || "Anonymous"}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusBadgeStyles[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Pending Requests
            </h2>

            {bookings.filter((b) => b.status === "Pending").length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <Hourglass size={28} className="mb-2" />
                <p className="text-sm">No pending requests.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {bookings
                  .filter((b) => b.status === "Pending")
                  .map((booking) => (
                    <div
                      key={booking._id}
                      className="border border-gray-100 rounded-xl px-4 py-3"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="font-semibold text-gray-900 text-sm">
                          {booking.serviceName || "Service Booking"}
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
                          Pending
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => approveBooking(booking._id)}
                          disabled={actioningId === booking._id}
                          className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-green-700 disabled:bg-gray-400"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => rejectBookingAction(booking._id)}
                          disabled={actioningId === booking._id}
                          className="border border-red-300 text-red-600 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Account Information */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mt-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Account Information
          </h2>
          <div className="flex flex-col gap-2 text-gray-700 text-sm">
            <div className="flex items-center gap-2">
              <UserIcon size={15} className="text-gray-400" /> {provider.name}
            </div>
            <div className="flex items-center gap-2">
              <Mail size={15} className="text-gray-400" /> {provider.email}
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={15} className="text-gray-400" />
              Joined{" "}
              {provider.createdAt
                ? new Date(provider.createdAt).toLocaleDateString("en-GB")
                : "-"}
            </div>
          </div>
        </div>
      </div>

      <EditProviderModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        provider={provider}
        onSaved={(updated) =>
          updateProvider({
            ...provider!,
            ...updated,
          })
        }
      />
    </div>
  );
}
