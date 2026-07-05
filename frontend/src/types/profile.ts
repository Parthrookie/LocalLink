export interface User {
  name: string;
  email: string;
  createdAt?: string;
}

export interface Provider {
  _id: string;
  name: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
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