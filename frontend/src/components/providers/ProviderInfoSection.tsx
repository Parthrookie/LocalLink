import type { Provider } from "../../types/provider";
import { providerStyles } from "../../styles/providerStyles";
import { Briefcase, MapPin } from "lucide-react";
import { useLightboxContext } from "../lightbox/LightboxProvider";
import { toLightboxImages } from "../../utils/lightbox";

interface Props {
  provider: Provider;
}

export default function ProviderInfoSection({ provider }: Props) {
  const shopPhotos = provider.shopPhotos ?? [];
  const { openLightbox } = useLightboxContext();

  const lightboxImages = toLightboxImages(
  shopPhotos,
  `${provider.name} Shop`
);

  return (
    <div className="space-y-6">
      {/* Shop Gallery */}
      <div className={providerStyles.infoSection}>
        <h2 className="text-xl font-semibold mb-4">Shop Gallery</h2>

        {(provider.shopPhotos ?? []).length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {shopPhotos.map((photo: string, index: number) => (
              <img
                key={index}
                src={photo}
                alt={`${provider.name} Shop ${index + 1}`}
                className="w-full h-40 object-cover rounded-lg border cursor-pointer hover:opacity-90 transition"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/600x300?text=Shop+Gallery";
                }}
                 onClick={(e) =>
  openLightbox(
    lightboxImages,
    index,
    e.currentTarget
  )
}
              />
            ))}
          </div>
        ) : (
          <img
            src="https://placehold.co/600x300?text=Shop+Photo"
            alt="No Shop Photos"
            className="w-full h-64 object-cover rounded-lg border"
          />
        )}
      </div>

      {/* Provider Information */}
      <div className={providerStyles.infoSection}>
        <h2 className="text-xl font-semibold mb-5">Provider Information</h2>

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

      {/* Skills */}
      {provider.skills && provider.skills.length > 0 && (
        <div className="mt-6 border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Skills & Services
          </h3>

          <div className="flex flex-wrap gap-2">
            {provider.skills.map((skill, index) => (
              <span
                key={index}
                className="px-4 py-2 bg-linear-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200 rounded-full text-sm font-medium shadow-sm hover:shadow-md hover:scale-105 transition-all duration-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Description */}
      {provider.description && (
        <div className={providerStyles.infoSection}>
          <h2 className="text-xl font-semibold mb-4">About Provider</h2>

          <p className="text-gray-600 leading-relaxed">
            {provider.description}
          </p>
        </div>
      )}
    </div>
  );
}
