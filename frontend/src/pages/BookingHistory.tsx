import { useEffect, useState } from "react";
import type { UserBooking } from "../types/profile";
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

        setUserBookings(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchUserBookings();
  }, []);

  const cancelBooking = async (bookingId: string) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");

      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      alert("Booking cancelled successfully");

      setUserBookings((prev) =>
        prev.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: "cancelled" }
            : booking
        )
      );
    } catch (error: any) {
      alert(error.message);
    }
  };

 return (
  <div className={profileStyles.page}>
    <h1 className={profileStyles.title}>
      My Booking History
    </h1>

    {userBookings.length === 0 ? (
      <p>No bookings found.</p>
    ) : (
      userBookings.map((booking) => (
        <div
          key={booking._id}
          className={profileStyles.bookingCard}
        >
          <p>
            <strong>Provider:</strong> {booking.provider?.name}
          </p>

          <p>
            <strong>Category:</strong> {booking.provider?.category}
          </p>

          <p>
            <strong>Phone:</strong> {booking.customerPhone}
          </p>

          <p>
  <strong>Status:</strong>{" "}
  <span
    className={`px-2 py-1 rounded text-sm ${
      booking.status === "approved"
        ? "bg-green-100 text-green-700"
        : booking.status === "rejected"
        ? "bg-red-100 text-red-700"
        : booking.status === "cancelled"
        ? "bg-gray-100 text-gray-700"
        : "bg-yellow-100 text-yellow-700"
    }`}
  >
    {booking.status}
  </span>
</p>

          {booking.status === "pending" && (
            <button
              onClick={() => cancelBooking(booking._id)}
              className={profileStyles.cancelButton}
            >
              Cancel Booking
            </button>
          )}

          <p>
            <strong>Booked On:</strong>{" "}
            {new Date(booking.bookingDate).toLocaleString()}
          </p>
        </div>
      ))
    )}
  </div>
);
}