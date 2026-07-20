import { BadgeCheck, Star, MapPin, Mail, Phone, Clock, Calendar, MessageCircle, User } from "lucide-react";
import type { Provider } from "../../types/provider";
import { providerStyles } from "../../styles/providerStyles";
import FavoriteButton from "./FavoriteButton";

interface Props {
  provider: Provider;
  onBookService: () => void;
  isOwnProvider?: boolean;
}

export default function ProviderHeader({ provider, onBookService, isOwnProvider }: Props) {
  const backgroundImage =
    provider.shopPhotos?.[0] || provider.profilePhoto || undefined;

  return (
    <div className={providerStyles.heroCard}>
      {/* Left column (35%) - provider image */}
      <div className={providerStyles.heroImageCol}>
        <div className={providerStyles.heroImageInner}>
          {provider.profilePhoto ? (
            <img
              src={provider.profilePhoto}
              alt={provider.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = "https://placehold.co/600x600?text=Provider";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-400">
              <User size={56} />
            </div>
          )}

          <FavoriteButton providerId={provider._id} variant="icon" />
        </div>
      </div>

      {/* Right column (65%) - info over blurred background */}
      <div className={providerStyles.heroInfoCol}>
        {backgroundImage && (
          <div
            className={providerStyles.heroInfoBg}
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
        )}
        <div className={providerStyles.heroInfoOverlay} />

        <div className={providerStyles.heroInfoContent}>
          {/* Row 1: name + verified badge */}
          <div className="flex items-center gap-2">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              {provider.name}
            </h1>
            {provider.isVerified && (
              <BadgeCheck className="w-6 h-6 text-blue-600 fill-blue-100" />
            )}
          </div>

          {/* Row 2: profession */}
          <p className="text-blue-600 font-medium">{provider.category}</p>

          {/* Row 3: rating / reviews / completed bookings */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-700">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold">{provider.rating.toFixed(1)}</span>
            <span className="text-gray-500">({provider.reviewCount} Reviews)</span>
            <span className="text-gray-400">•</span>
            <span>{provider.completedBookings ?? 0} Completed Bookings</span>
          </div>

          {/* Divider */}
          <hr className="border-t border-gray-200" />

          {/* Row 4: location / email / phone */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-500 shrink-0" />
              <span className="truncate">{provider.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-500 shrink-0" />
              <a
                href={`mailto:${provider.email}`}
                className="truncate hover:text-blue-600 hover:underline"
              >
                {provider.email}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-500 shrink-0" />
              <a
                href={`tel:${provider.phone}`}
                className="truncate hover:text-blue-600 hover:underline"
              >
                {provider.phone}
              </a>
            </div>
          </div>

          {/* Row 5: availability + working hours */}
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <span className="flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  provider.isAvailableToday === false ? "bg-gray-400" : "bg-green-500"
                }`}
              />
              {provider.isAvailableToday === false ? "Unavailable Today" : "Available Today"}
            </span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-gray-500" />
              {provider.workingHours || "9:00 AM - 6:00 PM"}
            </span>
          </div>

          {/* Row 6: actions */}
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={onBookService}
              disabled={isOwnProvider}
              className={
                isOwnProvider
                  ? "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gray-300 text-white font-medium cursor-not-allowed"
                  : providerStyles.heroBookButton
              }
            >
              <Calendar size={18} />
              {isOwnProvider ? "Your Service" : "Book Service"}
            </button>

            <a
              href={`mailto:${provider.email}`}
              className={providerStyles.heroMessageButton}
            >
              <MessageCircle size={18} />
              Message
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
