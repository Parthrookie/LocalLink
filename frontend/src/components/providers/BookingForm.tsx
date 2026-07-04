import { useState } from "react";

import { showSuccess,showError,showWarning} from "../../utils/toast";
interface BookingFormProps {
  providerId: string;
  onClose: () => void;
}

export default function BookingForm({
  providerId,
  onClose,
}: BookingFormProps) {
  const [customerPhone, setCustomerPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const handleBooking = async () => {
    if (!localStorage.getItem("userToken")) {
     showWarning("Please login first");
      return;
    }

    if (!customerPhone.trim()) {
      showWarning("Please enter phone number");
      return;
    }

    if (!bookingDate) {
      alert("Please select a booking date and time");
      return;
    }

    if (!customerAddress.trim()) {
      alert("Please enter your service address");
      return;
    }

    try {
      setBookingLoading(true);
      const token = localStorage.getItem("userToken");

      const response = await fetch(
        "http://localhost:5000/api/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            providerId,
            phone: customerPhone,        // Backend expects 'phone'
            bookingDate,                 // Backend expects 'bookingDate'
            address: customerAddress,    // Backend expects 'address'
            serviceName: "Service Booking", // Backend fallback or add service name state if needed
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
  throw new Error(data.message);
}

showSuccess(data.message);

      alert("Booking successful!");

      // Reset form fields
      setCustomerPhone("");
      setBookingDate("");
      setCustomerAddress("");

      onClose();
    } catch (error: any) {
      console.error(error);
          showError(error.message);
      
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="mt-4 p-4 border rounded-lg bg-gray-50 space-y-3">
      <h3 className="text-lg font-semibold text-gray-800">
        Book Service
      </h3>

      {/* Phone input */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Phone Number</label>
        <input
          type="tel"
          placeholder="Enter Phone Number"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Date and Time input */}
      <div>
        <label htmlFor="bookingDate" className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Booking Date & Time</label>
        <input
        id="bookingDate"
          type="datetime-local"
          value={bookingDate}
          onChange={(e) => setBookingDate(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Address textarea */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Service Address</label>
        <textarea
          placeholder="Enter Full Service Address"
          value={customerAddress}
          onChange={(e) => setCustomerAddress(e.target.value)}
          rows={3}
          className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={handleBooking}
          disabled={bookingLoading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:bg-blue-400"
        >
          {bookingLoading ? "Submitting..." : "Submit Booking"}
        </button>

        <button
          onClick={onClose}
          className="bg-gray-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-600 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}