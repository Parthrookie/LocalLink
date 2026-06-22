import type { Review } from "../../types/review";
import { providerStyles } from "../../styles/providerStyles";
interface Props {
  reviews: Review[];
}

export default function ProviderReviewsSection({ reviews }: Props) {
  return (
    <div className="provider-section">
      <h2>Reviews</h2>

      {reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        reviews.map((review) => (
          <div key={review._id} className={providerStyles.reviewCard}>
            <div className={providerStyles.reviewHeader}>
              <strong>{review.user?.name}</strong>

              <span>⭐ {review.rating}/5</span>
            </div>

            <p>{review.comment}</p>

            <small className={providerStyles.reviewDate}>
              {new Date(review.createdAt).toLocaleDateString()}
            </small>
          </div>
        ))
      )}
    </div>
  );
}
