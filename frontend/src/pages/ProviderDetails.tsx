import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { providerStyles } from "../styles/providerStyles";
import ProviderHeader from "../components/providers/ProviderHeader";
import ProviderTabs from "../components/providers/ProviderTabs";
import type { Provider } from "../types/provider";
import type { Review } from "../types/review";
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
        <ProviderHeader
          provider={provider}
          isOwnProvider={isOwnProvider}
          onBookService={() => {
            if (!isOwnProvider) {
              setShowBookingForm(true);
            }
          }}
        />

        {showBookingForm && (
          <div className={providerStyles.card + " mt-6"}>
            <BookingForm
              providerId={provider._id}
              onClose={() => setShowBookingForm(false)}
            />
          </div>
        )}

        <div className="mt-6">
          <ProviderTabs
            provider={provider}
            reviews={reviews}
            onReviewAdded={fetchReviews}
          />
        </div>
      </div>
    </div>
  );
}
