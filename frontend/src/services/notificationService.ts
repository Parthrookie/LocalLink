import type { NotificationResponse } from "../types/notification";

const API_URL = "http://localhost:5000/api/notifications";



export const getNotifications = async (token:string): Promise<NotificationResponse> => {
  const response = await fetch(API_URL, {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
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
  token:string,
) => {
  const response = await fetch(
    `${API_URL}/${notificationId}/read`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to mark notification as read.");
  }

  return response.json();
};

export const markAllNotificationsAsRead = async (token:string) => {
  const response = await fetch(
    `${API_URL}/read-all`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to mark all notifications as read.");
  }

  return response.json();
};