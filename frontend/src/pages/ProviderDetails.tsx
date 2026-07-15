import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
  const isOwnProvider = provider?.createdBy === userInfo?._id;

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
              onClick={() => {
                if (!isOwnProvider) {
                  setShowBookingForm(true);
                }
              }}
              disabled={isOwnProvider}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                isOwnProvider
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {isOwnProvider ? "Your Service" : "Book Service"}
            </button>
          </div>
          {showBookingForm && (
            <BookingForm
              providerId={provider._id}
              onClose={() => setShowBookingForm(false)}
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
