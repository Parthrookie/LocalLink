import { useEffect, useState } from "react";
import type { Booking, Provider } from "../types/profile";
import { profileStyles } from "../styles/profile";
import ProviderInfoCard from "../components/profile/ProviderInfoCard";
import { showSuccess, showError} from "../utils/toast";

export default function ProviderRequests() {
  const [provider, setProvider] = useState<Provider | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const fetchMyProvider = async () => {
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

    fetchMyProvider();
  }, []);

  useEffect(() => {
    if (!provider?._id) {
      console.log("No provider ID found");
      return;
    }

    console.log("Fetching bookings for:", provider._id);

    const fetchBookings = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/bookings/provider/${provider._id}`,
        );

        console.log("Status:", response.status);

        const data = await response.json();

        console.log("Bookings response:", data);

        setBookings(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchBookings();
  }, [provider]);
  // New
  useEffect(() => {
    if (!provider?._id) return;

    const fetchBookings = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/bookings/provider/${provider._id}`,
        );

        const data = await response.json();

        setBookings(data);
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };

    fetchBookings();
  }, [provider?._id]);

  const approveBooking = async (id: string) => {
    try {
      await fetch(`http://localhost:5000/api/bookings/${id}/approve`, {
        method: "PUT",
      });

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === id ? { ...booking, status: "approved" } : booking,
        ),
      );
      showSuccess("Booking approved successfully.");
    } catch (error) {
      console.error(error);
      showError("Failed to approve booking.");
    }
  };

    const rejectBooking = async (id: string) => {
    try {
      await fetch(`http://localhost:5000/api/bookings/${id}/reject`, {
        method: "PUT",
      });

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === id ? { ...booking, status: "rejected" } : booking,
        ),
      );
      showSuccess("Booking rejected successfully.");
    } catch (error) {
      console.error(error);
      showError("Failed to reject booking.");
    }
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
          <div className={profileStyles.bookingCard}>
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-semibold text-lg">{booking.customerName}</h3>

              <span
                className={`px-2 py-1 rounded text-sm ${
                  booking.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : booking.status === "rejected"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {booking.status}
              </span>
            </div>

            <div className="space-y-2">
              <p>
                <strong>Email:</strong> {booking.customerEmail}
              </p>

              <p>
                <strong>Phone:</strong> {booking.customerPhone}
              </p>

              <p>
                <strong>Booked On:</strong>{" "}
                {new Date(booking.bookingDate).toLocaleString()}
              </p>
            </div>

            {booking.status === "pending" && (
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => approveBooking(booking._id)}
                  className={profileStyles.approveButton}
                >
                  Approve
                </button>

                <button
                  onClick={() => rejectBooking(booking._id)}
                  className={profileStyles.rejectButton}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
