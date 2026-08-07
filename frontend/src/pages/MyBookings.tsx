import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../Context/AuthContext";

interface Provider {
  businessName: string;
}

interface Booking {
  _id: string;
  provider: Provider;
  serviceName: string;
  bookingDate: string;
  status: string;
}

function MyBookings() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (token) {
      fetchBookings();
    }
  }, [token]);

  const fetchBookings = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/bookings/my-bookings",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setBookings(res.data.bookings);
    } catch (err) {}
  };

  return (
    <div>
      <h1>My Bookings</h1>

      {bookings.map((booking) => (
        <div key={booking._id}>
          <h3>{booking.provider.businessName}</h3>

          <p>{booking.serviceName}</p>

          <p>{new Date(booking.bookingDate).toLocaleDateString()}</p>

          <p>{booking.status}</p>
        </div>
      ))}
    </div>
  );
}

export default MyBookings;
