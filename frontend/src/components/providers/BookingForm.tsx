import { useState } from "react";

interface BookingFormProps {
  providerId: string;
  onClose: () => void;
}

export default function BookingForm({
  providerId,
  onClose,
}: BookingFormProps) {
  const [customerPhone, setCustomerPhone] =
    useState("");

  const [bookingLoading, setBookingLoading] =
    useState(false);

  const handleBooking = async () => {
    if (!localStorage.getItem("userToken")) {
      alert("Please login first");
      return;
    }

    if (!customerPhone.trim()) {
      alert("Please enter phone number");
      return;
    }

    try {
      setBookingLoading(true);

      const token =
        localStorage.getItem("userToken");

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
            customerPhone,
          }),
        }
      );

      const data = await response.json();

      alert(data.message);

      setCustomerPhone("");

      onClose();
    } catch (error) {
      console.error(error);

      alert("Booking failed");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="mt-4 p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-3">
        Book Service
      </h3>

      <input
        type="text"
        placeholder="Enter Phone Number"
        value={customerPhone}
        onChange={(e) =>
          setCustomerPhone(e.target.value)
        }
        className="w-full border rounded-lg px-3 py-2 mb-3"
      />

      <div className="flex gap-2">
        <button
          onClick={handleBooking}
          disabled={bookingLoading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          {bookingLoading
            ? "Submitting..."
            : "Submit Booking"}
        </button>

        <button
          onClick={onClose}
          className="bg-gray-500 text-white px-4 py-2 rounded-lg"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}