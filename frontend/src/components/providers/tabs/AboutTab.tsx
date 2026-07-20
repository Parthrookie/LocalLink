import { Briefcase, Star, Award, CalendarCheck, CheckCircle2, MoreVertical } from "lucide-react";
import type { Provider } from "../../../types/provider";
import type { Review } from "../../../types/review";
import { providerStyles } from "../../../styles/providerStyles";
import { getRatingDistribution } from "../../../utils/reviewStats";
import ProfileAvatar from "../../profile/ProfileAvatar";

interface Props {
  provider: Provider;
  reviews: Review[];
  onViewAllReviews: () => void;
}

const DEFAULT_HIGHLIGHTS = [
  "Verified and background-checked provider",
  "Timely, reliable service every time",
  "Clear pricing with no hidden charges",
  "Friendly support before and after booking",
];

export default function AboutTab({ provider, reviews, onViewAllReviews }: Props) {
  const distribution = getRatingDistribution(reviews);
  const latestReviews = reviews.slice(0, 3);

  const highlights =
    provider.skills && provider.skills.length > 0
      ? provider.skills.slice(0, 6).map((skill) => `Skilled in ${skill}`)
      : DEFAULT_HIGHLIGHTS;

  const infoCards = [
    {
      icon: Briefcase,
      title: "Experience",
      value: provider.experience || "Not specified",
    },
    {
      icon: Award,
      title: "Profession",
      value: provider.category || "Not specified",
    },
    {
      icon: Star,
      title: "Rating",
      value: `${provider.rating?.toFixed(1) ?? "0.0"} / 5`,
    },
    {
      icon: CalendarCheck,
      title: "Completed Bookings",
      value: `${provider.completedBookings ?? 0}`,
    },
  ];

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Left column */}
      <div className="lg:col-span-2 space-y-8">
        <div>
          <h2 className="text-xl font-semibold mb-3">About Me</h2>
          <p className="text-gray-600 leading-relaxed">
            {provider.description || "This provider hasn't added a description yet."}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {infoCards.map(({ icon: Icon, title, value }) => (
            <div key={title} className={providerStyles.infoCard}>
              <div className={providerStyles.infoCardIcon}>
                <Icon size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{title}</p>
                <p className="font-semibold text-gray-900">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Why Choose Me?</h3>
          <ul className="space-y-3">
            {highlights.map((point, index) => (
              <li key={index} className="flex items-start gap-3 text-gray-700">
                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right column - Customer Reviews summary */}
      <div>
        <div className={providerStyles.reviewsSummaryCard}>
          <h3 className="text-lg font-semibold mb-4">Customer Reviews</h3>

          <div className="flex items-center gap-4 mb-5">
            <span className="text-4xl font-bold text-gray-900">
              {provider.rating?.toFixed(1) ?? "0.0"}
            </span>
            <div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(provider.rating || 0)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-200"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {provider.reviewCount} reviews
              </p>
            </div>
          </div>

          <div className="space-y-2 mb-6">
            {distribution.map(({ star, count, percent }) => (
              <div key={star} className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-6 shrink-0">{star}★</span>
                <div className={providerStyles.ratingBarTrack}>
                  <div
                    className={providerStyles.ratingBarFill}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-6 text-right shrink-0">{count}</span>
              </div>
            ))}
          </div>

          {latestReviews.length > 0 && (
            <div className="space-y-4 mb-5">
              {latestReviews.map((review) => (
                <div key={review._id} className="border-t border-gray-100 pt-4 first:border-t-0 first:pt-0">
                  <div className="flex items-start gap-3">
                    <ProfileAvatar name={review.user?.name || "User"} size={36} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-gray-900 truncate">
                          {review.user?.name || "Anonymous"}
                        </p>
                        <button
                          type="button"
                          aria-label="Review options"
                          className="text-gray-400 hover:text-gray-600 shrink-0"
                        >
                          <MoreVertical size={16} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                        <span className="flex items-center gap-0.5 text-yellow-500">
                          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                          {review.rating}
                        </span>
                        <span>•</span>
                        <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1.5 line-clamp-3">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={onViewAllReviews}
            className="w-full text-center border border-blue-600 text-blue-600 py-2.5 rounded-lg hover:bg-blue-50 transition-colors font-medium"
          >
            View All Reviews
          </button>
        </div>
      </div>
    </div>
  );
}
