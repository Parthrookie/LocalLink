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
  const [phoneError, setPhoneError] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const isValidPhone = (value: string) => /^\d{10}$/.test(value);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Digits only, max 10 characters - strips letters, spaces, and special characters
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setCustomerPhone(digitsOnly);
    if (phoneError) setPhoneError("");
  };

  const handleBooking = async () => {
    if (!localStorage.getItem("userToken")) {
     showWarning("Please login first");
      return;
    }

    if (!customerPhone.trim()) {
      showWarning("Please enter phone number");
      return;
    }

    if (!isValidPhone(customerPhone)) {
      setPhoneError("Please enter a valid 10-digit Indian mobile number.");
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
            phone: `+91${customerPhone}`,        // Backend expects 'phone'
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
      setPhoneError("");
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
        <div className="flex">
          <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 bg-gray-100 text-gray-600 text-sm">
            +91
          </span>
          <input
            type="tel"
            inputMode="numeric"
            placeholder="Enter 10-digit mobile number"
            value={customerPhone}
            onChange={handlePhoneChange}
            maxLength={10}
            className="w-full border rounded-r-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        {phoneError && (
          <p className="text-red-600 text-xs mt-1">{phoneError}</p>
        )}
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