import type { NotificationResponse } from "../types/notification";

const API_URL = "http://localhost:5000/api/notifications";

const getToken = () => localStorage.getItem("userToken");

// export const getNotifications = async (): Promise<NotificationResponse> => {
//   const response = await fetch(API_URL, {
//     headers: {
//       Authorization: `Bearer ${getToken()}`,
//     },
//   });

//   if (!response.ok) {
//     throw new Error("Failed to fetch notifications.");
//   }

//   return response.json();
// };


export const getNotifications = async (): Promise<NotificationResponse> => {
  const response = await fetch(API_URL, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch notifications.");
  }

  return response.json();
};

export const markNotificationAsRead = async (
  notificationId: string,
) => {
  const response = await fetch(
    `${API_URL}/${notificationId}/read`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to mark notification as read.");
  }

  return response.json();
};

export const markAllNotificationsAsRead = async () => {
  const response = await fetch(
    `${API_URL}/read-all`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to mark all notifications as read.");
  }

  return response.json();
};