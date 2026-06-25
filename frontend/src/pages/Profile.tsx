import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface User {
  name: string;
  email: string;
  createdAt?: string;
}
interface Provider {
  _id: string;
  name: string;
}

interface Booking {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: string;
  bookingDate: string;
}

interface UserBooking {
  _id: string;
  provider: {
    name: string;
    category?: string;
  };
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: string;
  bookingDate: string;
}
export function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [userBookings, setUserBookings] = useState<UserBooking[]>([]);
  const [provider, setProvider] = useState<Provider | null>(null);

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
    const fetchBookings = async () => {
      if (!provider) return;

      try {
        const response = await fetch(
          `http://localhost:5000/api/bookings/provider/${provider._id}`,
        );

        const data = await response.json();

        setBookings(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchBookings();
  }, [provider]);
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
  useEffect(() => {
    const fetchUserBookings = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/bookings/my-bookings",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          },
        );

        const data = await response.json();

        setUserBookings(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchUserBookings();
  }, []);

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
        },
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
            : booking,
        ),
      );
    } catch (error: any) {
      alert(error.message);
    }
  };
  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-lg shadow">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>

      {user ? (
        <div className="space-y-3">
          <p>
            <strong>Name:</strong> {user.name}
          </p>
          <div className="mt-4">
            <Link
              to="/edit-provider"
              className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Edit Provider
            </Link>
          </div>
          <p>
            <strong>Email:</strong> {user.email}
          </p>

          {user.createdAt && (
            <p>
              <strong>Joined:</strong>{" "}
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          )}
          <div className="mt-6 border-t pt-4">
            <h2 className="text-xl font-semibold mb-3">My Booking History</h2>

            {userBookings.length === 0 ? (
              <p>No bookings found.</p>
            ) : (
              userBookings.map((booking) => (
                <div key={booking._id} className="border p-4 rounded-lg mb-3">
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

          {provider && (
            <>
              <div className="mt-6 border-t pt-4">
                <h2 className="text-xl font-semibold">My Provider</h2>

                <p className="mt-2">
                  <strong>Name:</strong> {provider.name}
                </p>
              </div>

              <div className="mt-6 border-t pt-4">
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
                      </p>

                      <p>
                        <strong>Booked On:</strong>{" "}
                        {new Date(booking.bookingDate).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}
