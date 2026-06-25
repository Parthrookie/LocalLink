import { useEffect, useState } from "react";
import type { Booking, Provider } from "../types/profile";
import { profileStyles } from "../styles/profile";
import ProviderInfoCard from "../components/profile/ProviderInfoCard";
export default function ProviderRequests() {
  const [provider, setProvider] = useState<Provider | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
    
useEffect(() => {
  console.log("Provider state:", provider);
}, [provider]);

useEffect(() => {
  const fetchMyProvider = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/providers/my-provider",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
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
        `http://localhost:5000/api/bookings/provider/${provider._id}`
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

  console.log("Calling booking API for provider:", provider._id);

  const fetchBookings = async () => {
    try {
      const response = await fetch(
  `http://localhost:5000/api/bookings/provider/${provider._id}`
);

      console.log("RAW RESPONSE:", response);

      const data = await response.json();
      console.log("BOOKINGS DATA:", data);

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
    } catch (error) {
      console.error(error);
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
    } catch (error) {
      console.error(error);
    }


  };

 

 return (
  <div className={profileStyles.page}>
    <h1 className={profileStyles.title}>
      Provider Requests
    </h1>

    {provider && (
      <ProviderInfoCard provider={provider} />
    )}

    
    <h2 className={profileStyles.sectionTitle}>
      My Bookings ({bookings.length})
    </h2>

    {bookings.length === 0 ? (
      <p>No bookings yet.</p>
    ) : (
      bookings.map((booking) => (
        <div
          key={booking._id}
          className={profileStyles.bookingCard}
        >
          <p>
            <strong>Name:</strong> {booking.customerName}
          </p>

          <p>
            <strong>Email:</strong> {booking.customerEmail}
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
            <div className="flex gap-2 mt-3">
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

