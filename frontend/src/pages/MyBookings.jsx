import { useEffect, useState } from "react";
import axios from "axios";

function MyBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/bookings/my",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookings(res.data.bookings);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div>
      <h1>My Bookings</h1>

      {bookings.map((booking) => (
        <div key={booking._id}>
          <h3>{booking.provider.businessName}</h3>

          <p>{booking.serviceName}</p>

          <p>
            {new Date(
              booking.bookingDate
            ).toLocaleDateString()}
          </p>

          <p>{booking.status}</p>
        </div>
      ))}
    </div>
  );
}

export default MyBookings;