import { useEffect, useState } from "react";
import type { UserBooking } from "../types/profile";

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
  <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-lg shadow">
    <h1 className="text-3xl font-bold mb-6">
      My Booking History
    </h1>

    {userBookings.length === 0 ? (
      <p>No bookings found.</p>
    ) : (
      userBookings.map((booking) => (
        <div
          key={booking._id}
          className="border p-4 rounded-lg mb-3"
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
            <strong>Status:</strong> {booking.status}
          </p>

          {booking.status === "pending" && (
            <button
              onClick={() => cancelBooking(booking._id)}
              className="mt-2 bg-red-600 text-white px-3 py-1 rounded"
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