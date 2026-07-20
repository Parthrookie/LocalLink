import type { Review } from "../types/review";

export interface RatingDistributionEntry {
  star: number;
  count: number;
  percent: number;
}

export function getRatingDistribution(
  reviews: Review[],
): RatingDistributionEntry[] {
  const total = reviews.length;

  return [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter(
      (review) => Math.round(review.rating) === star,
    ).length;

    return {
      star,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  });
}
