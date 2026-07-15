export interface NotificationMetadata {
  bookingId?: string;
  providerId?: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  title: string;
  message: string;
  type: "provider" | "booking" | "review" | "system";
  link: string;
  isRead: boolean;
  metadata: NotificationMetadata;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationResponse {
  success: boolean;
  notifications: Notification[];
}