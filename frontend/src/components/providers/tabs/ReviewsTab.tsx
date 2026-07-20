import type { Provider } from "../../../types/provider";
import type { Review } from "../../../types/review";
import AddReviewForm from "../AddReviewForm";
import ProviderReviewsSection from "../ProviderReviewsSection";

interface Props {
  provider: Provider;
  reviews: Review[];
  onReviewAdded: () => void;
}

export default function ReviewsTab({ provider, reviews, onReviewAdded }: Props) {
  return (
    <div className="space-y-6">
      <AddReviewForm providerId={provider._id} onReviewAdded={onReviewAdded} />
      <ProviderReviewsSection reviews={reviews} />
    </div>
  );
}
