import { useState } from "react";
import { showSuccess,showError} from "../../utils/toast";
import { useAuth } from "../../Context/AuthContext";

interface Props {
  providerId: string;
  onReviewAdded: () => void;
}

export default function AddReviewForm({ providerId, onReviewAdded }: Props) {
const { token } = useAuth();
  
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      
      const response = await fetch("http://localhost:5000/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          providerId,
          rating,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      showSuccess("Review submitted!");
      onReviewAdded();

      setRating(5);
      setComment("");
    } catch (error:any) {
      console.error(error);
      showError(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-semibold">Leave a Review</h2>
      <label htmlFor="rating">Rating</label>
      <select
        id="rating"
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
        className="w-full border p-2 rounded"
      >
        <option value={5}>5 Stars</option>
        <option value={4}>4 Stars</option>
        <option value={3}>3 Stars</option>
        <option value={2}>2 Stars</option>
        <option value={1}>1 Star</option>
      </select>
      <label htmlFor="comment">Review</label>
      <textarea
        id="comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Write your review..."
        className="w-full border p-2 rounded"
        rows={4}
      />

      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Submit Review
      </button>
    </form>
  );
}
