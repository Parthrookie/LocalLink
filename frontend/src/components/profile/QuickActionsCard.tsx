import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CalendarCheck, Heart, Bell, HandHelping } from "lucide-react";
import { useNotification } from "../../Context/NotificationContext";
import { OPEN_NOTIFICATIONS_EVENT } from "../../utils/notificationsBus";
import QuickActionItem from "./QuickActionItem";

export default function QuickActionsCard() {
  const navigate = useNavigate();
  const { unreadCount } = useNotification();

  const openNotifications = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.dispatchEvent(new Event(OPEN_NOTIFICATIONS_EVENT));
  };

  const actions = [
    {
      key: "booking-history",
      icon: <CalendarCheck size={22} />,
      label: "My Booking History",
      onClick: () => navigate("/booking-history"),
    },
    {
      key: "favorites",
      icon: <Heart size={22} />,
      label: "Favorites",
      onClick: () => navigate("/favorites"),
    },
    {
      key: "notifications",
      icon: <Bell size={22} />,
      label: "Notifications",
      badge: unreadCount,
      onClick: openNotifications,
    },
    {
      key: "provider-request",
      icon: <HandHelping size={22} />,
      label: "Provider Request",
      onClick: () => navigate("/provider-requests"),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="rounded-[20px] border border-gray-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>

      <div className="mt-5 flex flex-col gap-3">
        {actions.map((action) => (
          <QuickActionItem
            key={action.key}
            icon={action.icon}
            label={action.label}
            badge={"badge" in action ? action.badge : undefined}
            onClick={action.onClick}
          />
        ))}
      </div>
    </motion.div>
  );
}
