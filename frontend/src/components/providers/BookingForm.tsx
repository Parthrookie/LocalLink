import { useState } from "react";
import { showSuccess, showError, showWarning } from "../../utils/toast";
import { useAuth } from "../../Context/AuthContext";

interface BookingFormProps {
  providerId: string;
  onClose: () => void;
}

export default function BookingForm({ providerId, onClose }: BookingFormProps) {
  const { token, user } = useAuth();
  const [customerPhone, setCustomerPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const isValidPhone = (value: string) => /^\d{10}$/.test(value);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setCustomerPhone(digitsOnly);
    if (phoneError) setPhoneError("");
  };

  const handleBooking = async () => {
    if (!token) {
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
      showWarning("Please select a booking date and time");
      return;
    }

    if (!customerAddress.trim()) {
      showWarning("Please enter your service address");
      return;
    }

    if (!window.Razorpay) {
      showError("Payment gateway SDK is loading. Please check your internet connection.");
      return;
    }

    try {
      setBookingLoading(true);

      // 1. Create the Booking in backend
      const bookingResponse = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          providerId,
          phone: `+91${customerPhone}`,
          bookingDate,
          address: customerAddress,
          serviceName: "Service Booking",
        }),
      });

      const bookingData = await bookingResponse.json();
      if (!bookingResponse.ok) {
        throw new Error(bookingData.message || "Failed to create booking");
      }

      const newBooking = bookingData.booking;

      // 2. Create Razorpay Order
      const orderResponse = await fetch("http://localhost:5000/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingId: newBooking._id,
        }),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok) {
        throw new Error(orderData.message || "Failed to initialize payment");
      }

      // 3. Open Razorpay Checkout Modal
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "LocalLink",
        description: "Visiting & Inspection Fee (Advance)",
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            // 4. Verify payment signature on backend
            const verifyResponse = await fetch("http://localhost:5000/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: newBooking._id,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(verifyData.message || "Payment verification failed");
            }

            showSuccess("Payment Successful! Booking Confirmed.");

            // Reset form
            setCustomerPhone("");
            setPhoneError("");
            setBookingDate("");
            setCustomerAddress("");
            onClose();
          } catch (verifyErr: any) {
            showError(verifyErr.message || "Payment verification failed");
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: `+91${customerPhone}`,
        },
        theme: {
          color: "#2563EB",
        },
        modal: {
          ondismiss: function () {
            showWarning("Payment was not completed. You can pay later from My Bookings.");
            onClose();
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error: any) {
      console.error(error);
      showError(error.message || "Something went wrong");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="mt-4 p-4 border rounded-lg bg-gray-50 space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Book Service</h3>
        <span className="text-sm font-semibold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
          Inspection Fee: ₹199
        </span>
      </div>

      {/* Phone input */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">
          Phone Number
        </label>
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
        {phoneError && <p className="text-red-600 text-xs mt-1">{phoneError}</p>}
      </div>

      {/* Date and Time input */}
      <div>
        <label
          htmlFor="bookingDate"
          className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider"
        >
          Booking Date & Time
        </label>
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
        <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">
          Service Address
        </label>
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
          {bookingLoading ? "Processing..." : "Pay ₹199 & Book"}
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