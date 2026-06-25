import { useEffect, useState } from "react";
import type { Booking, Provider } from "../types/profile";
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
  <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-lg shadow">
    <h1 className="text-3xl font-bold mb-6">Provider Requests</h1>
 {provider && <ProviderInfoCard provider={provider} />}
    <p>Total Bookings: {bookings.length}</p>
    <h2 className="text-xl font-semibold mb-3">My Bookings</h2>

    {bookings.length === 0 ? (
      <p>No bookings yet.</p>
    ) : (
      bookings.map((booking) => (
        <div
          key={booking._id}
          className="border p-4 rounded-lg mb-3"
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
            <strong>Status:</strong> {booking.status}
          </p>

          {booking.status === "pending" && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => approveBooking(booking._id)}
                className="bg-green-600 text-white px-3 py-1 rounded"
              >
                Approve
              </button>

              <button
                onClick={() => rejectBooking(booking._id)}
                className="bg-red-600 text-white px-3 py-1 rounded"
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

