export interface User {
  _id?: string;
  name: string;
  email: string;
  role?: "user" | "admin";
  createdAt?: string;
  phone?: string;
  bio?: string;
  address?: string;
  location?: string;
  avatar?: string;
}

export interface Provider {
  _id: string;
  name: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  category?: string;
  location?: string;
  phone?: string;
  email?: string;
  description?: string;
  skills?: string[];
  businessHours?: string;
  profilePhoto?: string;
}

export interface Booking {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: string;
  bookingDate: string;
}

export interface UserBooking {
  _id: string;
  provider: {
    name: string;
    category?: string;
  };
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: string;
  bookingDate: string;
}