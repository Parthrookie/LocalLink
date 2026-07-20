import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../Context/NotificationContext";
import { OPEN_NOTIFICATIONS_EVENT } from "../utils/notificationsBus";
import {
  Bell,
  CalendarDays,
  Shield,
  Star,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { formatDistanceToNow, isToday, isYesterday } from "date-fns";

export default function NotificationBell() {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useNotification();

  const [open, setOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleExternalOpen = () => setOpen(true);

    window.addEventListener(OPEN_NOTIFICATIONS_EVENT, handleExternalOpen);

    return () =>
      window.removeEventListener(OPEN_NOTIFICATIONS_EVENT, handleExternalOpen);
  }, []);

  const getNotificationIcon = (
    notification: (typeof notifications)[number],
  ) => {
    if (notification.type === "provider") {
      return <Shield className="h-5 w-5 text-green-600" />;
    }

    if (notification.type === "review") {
      return <Star className="h-5 w-5 text-yellow-500" />;
    }

    if (notification.type === "system") {
      return <Bell className="h-5 w-5 text-gray-500" />;
    }

    if (
      notification.title.toLowerCase().includes("accepted") ||
      notification.title.toLowerCase().includes("approved")
    ) {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    }

    if (
      notification.title.toLowerCase().includes("rejected") ||
      notification.title.toLowerCase().includes("cancelled")
    ) {
      return <XCircle className="h-5 w-5 text-red-600" />;
    }

    return <CalendarDays className="h-5 w-5 text-blue-600" />;
  };

  const getNotificationStyle = (
    notification: (typeof notifications)[number],
  ) => {
    if (notification.type === "provider") {
      return notification.isRead
        ? "border-l-4 border-green-500 bg-white"
        : "border-l-4 border-green-500 bg-green-50";
    }

    if (notification.type === "review") {
      return notification.isRead
        ? "border-l-4 border-yellow-500 bg-white"
        : "border-l-4 border-yellow-500 bg-yellow-50";
    }

    if (notification.type === "system") {
      return notification.isRead
        ? "border-l-4 border-gray-400 bg-white"
        : "border-l-4 border-gray-400 bg-gray-50";
    }

    return notification.isRead
      ? "border-l-4 border-blue-500 bg-white"
      : "border-l-4 border-blue-500 bg-blue-50";
  };

  const handleNotificationClick = async (
    notification: (typeof notifications)[number],
  ) => {
    try {
      if (!notification.isRead) {
        await markAsRead(notification._id);
      }

      setOpen(false);

      console.log("Notification:", notification);
      console.log("Link:", notification.link);

      if (notification.link) {
        navigate(notification.link);
      }
    } catch (error) {
      console.error("Failed to open notification:", error);
    }
  };

  // const groupedNotifications = {
  //   Today: notifications.filter((notification) => {
  //     const created = new Date(notification.createdAt);
  //     const today = new Date();

  //     return created.toDateString() === today.toDateString();
  //   }),

  //   Yesterday: notifications.filter((notification) => {
  //     const created = new Date(notification.createdAt);

  //     const yesterday = new Date();
  //     yesterday.setDate(yesterday.getDate() - 1);

  //     return created.toDateString() === yesterday.toDateString();
  //   }),

  //   Earlier: notifications.filter((notification) => {
  //     const created = new Date(notification.createdAt);

  //     const yesterday = new Date();
  //     yesterday.setDate(yesterday.getDate() - 1);

  //     return (
  //       created.toDateString() !== new Date().toDateString() &&
  //       created.toDateString() !== yesterday.toDateString()
  //     );
  //   }),
  // };

  const groupedNotifications = {
    Today: notifications.filter((n) => isToday(new Date(n.createdAt))),

    Yesterday: notifications.filter((n) => isYesterday(new Date(n.createdAt))),

    Earlier: notifications.filter(
      (n) =>
        !isToday(new Date(n.createdAt)) && !isYesterday(new Date(n.createdAt)),
    ),
  };

  console.log("Bell notifications:", notifications);
console.log("Unread:", unreadCount);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <Bell className="h-6 w-6 text-gray-700" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center px-1">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="
    absolute
    right-0
    mt-3
    w-96
    bg-white
    rounded-xl
    shadow-xl
    border
    border-gray-200
    overflow-hidden
    z-50
    animate-in
    fade-in
    zoom-in-95
    duration-200
  "
        >
          <div className="sticky top-0 flex items-center justify-between px-4 py-3 border-b bg-white z-10">
            <div>
              <h3 className="font-semibold text-gray-900">Notifications</h3>

              <p className="text-xs text-gray-500">{unreadCount} unread</p>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  markAllAsRead();
                }}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Mark all
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y">
            {loading ? (
              <div className="p-6 text-center text-gray-500">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
                <Bell className="h-10 w-10 text-gray-300 mb-3" />

                <p className="font-medium text-gray-700">
                  You're all caught up!
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  No notifications available.
                </p>
              </div>
            ) : (
              // notifications.map((notification) => (
              //   <div
              //     onClick={() => handleNotificationClick(notification)}
              //     key={notification._id}
              //     className={`flex items-start gap-3 px-4 py-4 border-b last:border-b-0 cursor-pointer active:scale-[0.99] transition-all duration-200 hover:shadow-sm hover:translate-x-1 hover:bg-gray-50 ${getNotificationStyle(
              //       notification,
              //     )}`}
              //   >
              //     {/* Icon */}
              //     <div className="mt-1 flex-shrink-0">
              //       {getNotificationIcon(notification)}
              //     </div>

              //     {/* Content */}
              //     <div className="flex-1 min-w-0">
              //       <div className="flex items-center justify-between gap-2">
              //         <h4 className="font-semibold text-gray-900 text-sm truncate">
              //           {notification.title}
              //         </h4>

              //         {!notification.isRead && (
              //           <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
              //         )}
              //       </div>

              //       <p className="text-sm text-gray-600 mt-1 break-words">
              //         {notification.message}
              //       </p>

              //       <p className="text-xs text-gray-400 mt-2">
              //         {formatDistanceToNow(new Date(notification.createdAt), {
              //           addSuffix: true,
              //         })}
              //       </p>
              //     </div>
              //   </div>
              // ))
              Object.entries(groupedNotifications).map(
                ([group, items]) =>
                  items.length > 0 && (
                    <div key={group}>
                      <div className="sticky top-0 bg-gray-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        {group}
                      </div>

                      {items.map((notification) => (
                        <div
                          onClick={() => handleNotificationClick(notification)}
                          key={notification._id}
                          className={`flex items-start gap-3 px-4 py-4 border-b last:border-b-0 cursor-pointer active:scale-[0.99] transition-all duration-200 hover:shadow-sm hover:translate-x-1 hover:bg-gray-50 ${getNotificationStyle(
                            notification,
                          )}`}
                        >
                          {/* Icon */}
                          <div className="mt-1 flex-shrink-0">
                            {getNotificationIcon(notification)}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-semibold text-gray-900 text-sm truncate">
                                {notification.title}
                              </h4>

                              {!notification.isRead && (
                                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
                              )}
                            </div>

                            <p className="text-sm text-gray-600 mt-1 break-words">
                              {notification.message}
                            </p>

                            <p className="text-xs text-gray-400 mt-2">
                              {formatDistanceToNow(
                                new Date(notification.createdAt),
                                {
                                  addSuffix: true,
                                },
                              )}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ),
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
