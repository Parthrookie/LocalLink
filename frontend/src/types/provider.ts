export interface Provider {
  _id: string;
  name: string;
  category: string;
  location: string;
  phone: string;
  email: string;
  experience: string;
  skills?: string[];
  status: string;
  description?: string;
  rating: number;
  reviewCount: number;
  profilePhoto?: string;
  shopPhotos?: string[];
  createdBy: string;
  isVerified?: boolean;
  completedBookings?: number;
  isAvailableToday?: boolean;
  workingHours?: string;
}
