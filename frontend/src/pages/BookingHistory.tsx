import { useEffect, useState } from "react";
import type { UserBooking } from "../types/profile";
import { showSuccess, showError } from "../utils/toast";
import { profileStyles } from "../styles/profile";

export default function BookingHistory() {
  const [userBookings, setUserBookings] = useState<UserBooking[]>([]);

  useEffect(() => {
    const fetchUserBookings = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/bookings/my-bookings",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          }
        );

        const data = await response.json();

        console.log("Bookings API Response:", data);

        if (response.ok) {
          // Fix: use the bookings array from the API response
          setUserBookings(data.bookings || []);
        } else {
          console.error(data.message);
          setUserBookings([]);
        }
      } catch (error) {
        console.error(error);
        setUserBookings([]);
      }
    };

    fetchUserBookings();
  }, []);

  const cancelBooking = async (bookingId: string) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      showSuccess("Booking cancelled successfully");

      setUserBookings((prev) =>
        prev.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: "Cancelled" }
            : booking
        )
      );
    } catch (error: any) {
      alert(error.message);
      showError(error.message);
    }
  };

  return (
    <div className={profileStyles.page}>
      <h1 className="text-3xl font-bold text-blue-700 mb-6">
        My Booking History ({userBookings.length})
      </h1>

      {userBookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        userBookings.map((booking) => (
          <div
            key={booking._id}
            className={profileStyles.bookingCard}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-lg">
                  {booking.provider?.name ||
                    booking.customerName ||
                    "Provider"}
                </h3>

                <p className="text-gray-500 text-sm">
                  {booking.provider?.category || ""}
                </p>
              </div>

              <span
                className={`px-2 py-1 rounded text-sm ${
                  booking.status === "Accepted"
                    ? "bg-green-100 text-green-700"
                    : booking.status === "Rejected"
                    ? "bg-red-100 text-red-700"
                    : booking.status === "Cancelled"
                    ? "bg-gray-100 text-gray-700"
                    : booking.status === "Completed"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {booking.status}
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <p>
                <strong>Email:</strong>{" "}
                {booking.customerEmail}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {booking.customerPhone}
              </p>

              <p>
                <strong>Booked On:</strong>{" "}
                {new Date(
                  booking.bookingDate
                ).toLocaleString()}
              </p>
            </div>

            {booking.status === "Pending" && (
              <button
                onClick={() =>
                  cancelBooking(booking._id)
                }
                className={profileStyles.cancelButton}
              >
                Cancel Booking
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}