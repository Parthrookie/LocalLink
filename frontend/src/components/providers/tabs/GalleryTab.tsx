import { ImageOff } from "lucide-react";
import type { Provider } from "../../../types/provider";
import { useLightboxContext } from "../../lightbox/LightboxProvider";
import { toLightboxImages } from "../../../utils/lightbox";

interface Props {
  provider: Provider;
}

export default function GalleryTab({ provider }: Props) {
  const shopPhotos = provider.shopPhotos ?? [];
  const { openLightbox } = useLightboxContext();

  const lightboxImages = toLightboxImages(shopPhotos, `${provider.name} Shop`);

  if (shopPhotos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <ImageOff className="mx-auto mb-3 text-gray-300" size={36} />
        <p>No gallery photos have been added yet.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-5">Gallery</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {shopPhotos.map((photo, index) => (
          <img
            key={index}
            src={photo}
            alt={`${provider.name} Shop ${index + 1}`}
            className="w-full h-40 object-cover rounded-lg border cursor-pointer hover:opacity-90 transition"
            onError={(e) => {
              e.currentTarget.src = "https://placehold.co/600x300?text=Shop+Gallery";
            }}
            onClick={(e) => openLightbox(lightboxImages, index, e.currentTarget)}
          />
        ))}
      </div>
    </div>
  );
}
