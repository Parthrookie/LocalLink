import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Hourglass } from "lucide-react";
import BookingCard from "./BookingCard";
import { Skeleton } from "../../ui/skeleton";
import type { BookingRecord } from "../../hooks/useMyBookings";

interface PendingBookingsCardProps {
  bookings: BookingRecord[];
  loading: boolean;
  error: string | null;
}

export default function PendingBookingsCard({
  bookings,
  loading,
  error,
}: PendingBookingsCardProps) {
  const navigate = useNavigate();

  const pendingBookings = bookings
    .filter((booking) => booking.status === "Pending")
    .slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25, ease: "easeOut", delay: 0.05 }}
      whileHover={{ y: -2 }}
      className="rounded-[20px] border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Pending Bookings</h2>

        <button
          onClick={() => navigate("/booking-history")}
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          View All
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {loading ? (
          <>
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </>
        ) : error ? (
          <p className="py-6 text-center text-sm text-red-500">{error}</p>
        ) : pendingBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Hourglass size={28} className="mb-2 text-gray-300" />
            <p className="text-sm text-gray-500">No pending bookings.</p>
          </div>
        ) : (
          pendingBookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              onClick={() => navigate("/booking-history")}
            />
          ))
        )}
      </div>
    </motion.div>
  );
}
