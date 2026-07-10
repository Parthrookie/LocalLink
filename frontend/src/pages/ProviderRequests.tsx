import { useEffect, useRef, useState } from "react";
import type { Provider } from "../types/profile";
import { profileStyles } from "../styles/profile";
import ProviderInfoCard from "../components/profile/ProviderInfoCard";
import { showSuccess, showError } from "../utils/toast";

// 🔧 Local interface matching what the backend actually returns for a populated booking.
// Your old Booking type expected flat customerName/customerEmail/customerPhone fields,
// but the backend populates "customer" as an object ({ name, email }) and phone/address/
// serviceName live directly on the booking itself (they're what the customer submitted).
interface BookingCustomer {
  _id: string;
  name?: string;
  email?: string;
}

interface Booking {
  _id: string;
  customer?: BookingCustomer;
  serviceName?: string;
  description?: string;
  phone?: string;
  address?: string;
  bookingDate: string;
  status: "Pending" | "Accepted" | "Rejected" | "Completed" | "Cancelled";
}

const API_URL = "http://localhost:5000/api";
const POLL_INTERVAL_MS = 5000;

export default function ProviderRequests() {
  const [provider, setProvider] = useState<Provider | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const isMounted = useRef(true);

  const getToken = () => localStorage.getItem("userToken");

  useEffect(() => {
    const fetchMyProvider = async () => {
      try {
        const response = await fetch(`${API_URL}/providers/my-provider`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        if (!response.ok) return;

        const data = await response.json();
        setProvider(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchMyProvider();
  }, []);

  // 🔧 FIX: the old fetch hit /api/bookings/provider/:providerId with no auth header
  // and no route on the backend actually matching that shape — the backend route is
  // GET /api/bookings/provider (no ID in the URL; it derives the provider from the
  // logged-in user's token). Also added auth header, which was missing entirely.
  const fetchBookings = async (isBackgroundRefresh = false) => {
    try {
      const response = await fetch(`${API_URL}/bookings/provider`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!isMounted.current) return;

      if (data.success) {
        setBookings(data.bookings);
      }
    } catch (error) {
      if (!isBackgroundRefresh) {
        console.error("Fetch error:", error);
      }
    }
  };

  useEffect(() => {
    if (!provider?._id) return;

    isMounted.current = true;
    fetchBookings(false);

    // Poll so new requests appear without a manual page refresh.
    const interval = setInterval(() => {
      fetchBookings(true);
    }, POLL_INTERVAL_MS);

    return () => {
      isMounted.current = false;
      clearInterval(interval);
    };
  }, [provider?._id]);

  // 🔧 FIX: backend route is PATCH /api/bookings/:id/accept, not PUT /:id/approve.
  // Also added the missing Authorization header — every provider-side booking route
  // requires it now, including ownership checks server-side.
  const approveBooking = async (id: string) => {
    if (actioningId) return;
    setActioningId(id);

    try {
      const response = await fetch(`${API_URL}/bookings/${id}/accept`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!data.success) {
        showError(data.message || "Failed to approve booking.");
        return;
      }

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === id ? { ...booking, status: "Accepted" } : booking,
        ),
      );
      showSuccess("Booking approved successfully.");
    } catch (error) {
      console.error(error);
      showError("Failed to approve booking.");
    } finally {
      setActioningId(null);
    }
  };

  const rejectBooking = async (id: string) => {
    if (actioningId) return;
    setActioningId(id);

    try {
      const response = await fetch(`${API_URL}/bookings/${id}/reject`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!data.success) {
        showError(data.message || "Failed to reject booking.");
        return;
      }

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === id ? { ...booking, status: "Rejected" } : booking,
        ),
      );
      showSuccess("Booking rejected successfully.");
    } catch (error) {
      console.error(error);
      showError("Failed to reject booking.");
    } finally {
      setActioningId(null);
    }
  };

  const statusStyles: Record<Booking["status"], string> = {
    Pending: "bg-yellow-100 text-yellow-700",
    Accepted: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
    Completed: "bg-blue-100 text-blue-700",
    Cancelled: "bg-gray-100 text-gray-700",
  };

  return (
    <div className={profileStyles.page}>
      <h1 className={profileStyles.title}>Provider Requests</h1>

      {provider && <ProviderInfoCard provider={provider} />}

      <h2 className={profileStyles.sectionTitle}>
        My Bookings ({bookings.length})
      </h2>

      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        bookings.map((booking) => (
          <div className={profileStyles.bookingCard} key={booking._id}>
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-semibold text-lg">
                {booking.customer?.name || "Anonymous Customer"}
              </h3>

              <span className={`px-2 py-1 rounded text-sm ${statusStyles[booking.status]}`}>
                {booking.status}
              </span>
            </div>

            <div className="space-y-2">
              <p>
                <strong>Service:</strong> {booking.serviceName || "N/A"}
              </p>

              <p>
                <strong>Email:</strong> {booking.customer?.email || "N/A"}
              </p>

              <p>
                <strong>Phone:</strong> {booking.phone || "N/A"}
              </p>

              <p>
                <strong>Address:</strong> {booking.address || "N/A"}
              </p>

              <p>
                <strong>Booked On:</strong>{" "}
                {booking.bookingDate ? new Date(booking.bookingDate).toLocaleString() : "N/A"}
              </p>
            </div>

            {booking.status === "Pending" && (
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => approveBooking(booking._id)}
                  disabled={actioningId === booking._id}
                  className={profileStyles.approveButton}
                >
                  {actioningId === booking._id ? "..." : "Approve"}
                </button>

                <button
                  onClick={() => rejectBooking(booking._id)}
                  disabled={actioningId === booking._id}
                  className={profileStyles.rejectButton}
                >
                  {actioningId === booking._id ? "..." : "Reject"}
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
