import { User, Star } from "lucide-react";
import type { Provider } from "../../types/provider";
import { providerStyles } from "../../styles/providerStyles";

interface Props {
  provider: Provider;
}

export default function ProviderHeader({ provider }: Props) {
 const profilePhotoUrl = provider.profilePhoto
  ? `http://localhost:5000/uploads/providers/${provider.profilePhoto}`
  : "https://placehold.co/120x120?text=User";

  return (
    <div className={providerStyles.header}>
      <div className="flex items-center gap-5">
        <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white bg-white shadow-md">
          {provider.profilePhoto ? (
            <img
              src={profilePhotoUrl}
              alt={provider.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src =
                  "https://placehold.co/120x120?text=User";
              }}
            />
          ) : (
            <div className={providerStyles.avatar}>
              <User size={40} />
            </div>
          )}
        </div>

        <div>
          <h1 className="text-4xl font-bold">
            {provider.name}
          </h1>

          <p className="text-blue-100 text-lg">
            {provider.category}
          </p>

          <div className="flex items-center gap-2 mt-2">
            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />

            <span className="font-semibold">
              {provider.rating.toFixed(1)}
            </span>

            <span className="text-gray-500">
              ({provider.reviewCount} reviews)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}