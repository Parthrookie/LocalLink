import { useEffect, useState } from "react";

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
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchBookings = async () => {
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
  }, []);

  return { bookings, loading, error };
}
