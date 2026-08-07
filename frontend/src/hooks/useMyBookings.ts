import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";

export interface BookingRecord {
  _id: string;
  provider: {
    name: string;
    category?: string;
  };
  serviceName?: string;
  bookingDate: string;
  status: "Pending" | "Accepted" | "Rejected" | "Completed" | "Cancelled";
}

interface UseMyBookingsResult {
  bookings: BookingRecord[];
  loading: boolean;
  error: string | null;
}

export function useMyBookings(): UseMyBookingsResult {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {

     if (!token) {
    setLoading(false);
    return;
  }
    let cancelled = false;

    const fetchBookings = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/bookings/my-bookings",
          {
            headers: {
             Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load bookings");
        }

        if (!cancelled) {
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || "Failed to load bookings");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return { bookings, loading, error };
}
