import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { providerStyles } from "../styles/providerStyles";
import ProviderHeader from "../components/providers/ProviderHeader";
import ProviderInfoSection from "../components/providers/ProviderInfoSection";
import ProviderContactCard from "../components/providers/ProviderContactCard";
import type { Provider } from "../types/provider";
import ProviderReviewsSection from "../components/providers/ProviderReviewsSection";
import type { Review } from "../types/review";
import AddReviewForm from "../components/providers/AddReviewForm";
import FavoriteButton from "../components/providers/FavoriteButton";
import BookingForm from "../components/providers/BookingForm";

export default function ProviderDetails() {
  const { id } = useParams();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showBookingForm, setShowBookingForm] = useState(false);
  
  // Booking Form State Parameters
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  
  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reviews/provider/${id}`,
      );
      const data = await response.json();
      setReviews(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetch(`http://localhost:5000/api/providers/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setProvider(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchReviews();
  }, [id]);

  // Integrated Booking Submission Handler
  const handleBookingSubmit = async () => {
    if (!provider) return;

    try {
      if (!customerPhone || !selectedDate || !customerAddress) {
        alert("Please fill in all the booking fields!");
        return;
      }

      setBookingLoading(true);

      const bookingData = {
        providerId: provider._id,
        phone: customerPhone,       
        bookingDate: selectedDate,  
        address: customerAddress,   
        serviceName: provider.category || "General Service", 
      };

      const token = localStorage.getItem("userToken");
      await axios.post("http://localhost:5000/api/bookings", bookingData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert("Booking successful!");
      setShowBookingForm(false); // Close form on success
      
      // Reset form states
      setCustomerPhone("");
      setSelectedDate("");
      setCustomerAddress("");
    } catch (error: any) {
      console.error("Booking error details:", error.response?.data?.message);
      alert(error.response?.data?.message || "Something went wrong while booking.");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center mt-10">Loading provider details...</div>;
  }

  if (!provider) {
    return <div className="text-center mt-10">Provider not found.</div>;
  }

  return (
    <div className={providerStyles.page}>
      <div className={providerStyles.container}>
        <div className={providerStyles.card}>
          <ProviderHeader provider={provider} />
          
          <div className="mt-4 mb-4 flex gap-3">
            <FavoriteButton providerId={provider._id} />
            <button
              onClick={() => setShowBookingForm(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-medium transition"
            >
              Book Service
            </button>
          </div>

          {/* Dynamic Booking Overlap Modal or Dropdown configuration */}
          {showBookingForm && (
            <BookingForm
              providerId={provider._id}
              onClose={() => setShowBookingForm(false)}
              phone={customerPhone}
              setPhone={setCustomerPhone}
              bookingDate={selectedDate}
              setBookingDate={setSelectedDate}
              address={customerAddress}
              setAddress={setCustomerAddress}
              onSubmit={handleBookingSubmit}
              loading={bookingLoading}
            />
          )}

          <div className={providerStyles.content}>
            <div className="lg:col-span-2">
              <ProviderInfoSection provider={provider} />
              {provider && (
                <AddReviewForm
                  providerId={provider._id}
                  onReviewAdded={fetchReviews}
                />
              )}
              <ProviderReviewsSection reviews={reviews} />
            </div>

            <div>
              <ProviderContactCard provider={provider} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}