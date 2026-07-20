import { motion } from "framer-motion";
import {
  Wrench,
  Sparkles,
  Zap,
  Home,
  Scissors,
  Car,
  CalendarClock,
} from "lucide-react";
import type { BookingRecord } from "../../hooks/useMyBookings";

interface BookingCardProps {
  booking: BookingRecord;
  onClick: () => void;
}

const STATUS_STYLES: Record<string, string> = {
  Completed: "bg-blue-100 text-blue-700",
  Pending: "bg-orange-100 text-orange-700",
  Cancelled: "bg-gray-200 text-gray-700",
  Accepted: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
};

function getServiceIcon(category?: string) {
  const key = (category || "").toLowerCase();

  if (key.includes("clean")) return <Sparkles size={17} />;
  if (key.includes("electric")) return <Zap size={17} />;
  if (key.includes("home") || key.includes("repair")) return <Home size={17} />;
  if (key.includes("salon") || key.includes("beauty"))
    return <Scissors size={17} />;
  if (key.includes("auto") || key.includes("car")) return <Car size={17} />;
  return <Wrench size={17} />;
}

export default function BookingCard({ booking, onClick }: BookingCardProps) {
  const serviceLabel =
    booking.serviceName || booking.provider?.category || "Service";

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2 }}
      className="flex w-full items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 text-left shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        {getServiceIcon(booking.provider?.category)}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-gray-900">
          {serviceLabel}
        </p>
        <p className="truncate text-xs text-gray-500">
          {booking.provider?.name || "Provider"}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-400">
          <CalendarClock size={12} />
          {new Date(booking.bookingDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
          STATUS_STYLES[booking.status] || "bg-gray-100 text-gray-700"
        }`}
      >
        {booking.status}
      </span>
    </motion.button>
  );
}
