import type { LightboxImage } from "../types/lightbox";

export const toLightboxImages = (
  images: string[],
  altPrefix: string
): LightboxImage[] => {
  return images.map((url, index) => ({
    url,
    alt: `${altPrefix} ${index + 1}`,
  }));
};