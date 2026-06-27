import type { Provider } from "../../types/provider";
import { providerStyles } from "../../styles/providerStyles";
import { Briefcase, MapPin } from "lucide-react";

interface Props {
  provider: Provider;
}

export default function ProviderInfoSection({ provider }: Props) {
  const shopPhotoUrl = provider.shopPhoto
    ? `http://localhost:5000/uploads/providers/${provider.shopPhoto}`
    : "https://placehold.co/600x300?text=Shop+Photo";

  return (
    <div className="space-y-6">

      {/* Shop Photo */}
      <div className={providerStyles.infoSection}>
        <h2 className="text-xl font-semibold mb-4">
          Shop Photo
        </h2>

        <img
          src={shopPhotoUrl}
          alt={`${provider.name} Shop`}
          className="w-full h-64 object-cover rounded-lg border"
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/600x300?text=Shop+Photo";
          }}
        />
      </div>

      {/* Provider Information */}
      <div className={providerStyles.infoSection}>
        <h2 className="text-xl font-semibold mb-5">
          Provider Information
        </h2>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Briefcase className="text-blue-600" />
            <span>
              <strong>Experience:</strong> {provider.experience}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="text-blue-600" />
            <span>
              <strong>Location:</strong> {provider.location}
            </span>
          </div>
        </div>
      </div>

      {provider.skills && provider.skills.length > 0 && (
        <div className="mt-6 border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Skills & Services
          </h3>

          <div className="flex flex-wrap gap-2">
            {provider.skills.map((skill, index) => (
              <span
                key={index}
                className="
                  px-4 py-2
                  bg-linear-to-r from-blue-50 to-indigo-50
                  text-blue-700
                  border border-blue-200
                  rounded-full
                  text-sm
                  font-medium
                  shadow-sm
                  hover:shadow-md
                  hover:scale-105
                  transition-all
                  duration-200
                "
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {provider.description && (
        <div className={providerStyles.infoSection}>
          <h2 className="text-xl font-semibold mb-4">
            About Provider
          </h2>

          <p className="text-gray-600 leading-relaxed">
            {provider.description}
          </p>
        </div>
      )}
    </div>
  );
}