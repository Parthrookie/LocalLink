
import { createContext, useCallback, useContext, useState } from "react";

import type {
  LightboxContextType,
  LightboxImage,
  LightboxProviderProps,
} from "../../types/lightbox";

import { useRef } from "react";

const LightboxContext = createContext<LightboxContextType | null>(null);

export const LightboxProvider = ({ children }: LightboxProviderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [images, setImages] = useState<LightboxImage[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerElementRef = useRef<HTMLElement | null>(null);

  const openLightbox = useCallback(
    (
      images: LightboxImage[],
      index = 0,
      triggerElement?: HTMLElement | null,
    ) => {
      triggerElementRef.current = triggerElement ?? null;

      setImages(images);
      setActiveIndex(index);
      setIsOpen(true);
    },
    [],
  );

  const closeLightbox = useCallback(() => {
    setIsOpen(false);

    requestAnimationFrame(() => {
      triggerElementRef.current?.focus();
    });
  }, []);

  const goToNext = useCallback(() => {
    if (images.length === 0) return;

    setActiveIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const goToPrevious = useCallback(() => {
    if (images.length === 0) return;

    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const goToImage = useCallback(
    (index: number) => {
      if (images.length === 0) return;

      if (index < 0 || index >= images.length) return;

      setActiveIndex(index);
    },
    [images.length],
  );

  return (
    <LightboxContext.Provider
      value={{
        isOpen,
        images,
        activeIndex,
        openLightbox,
        closeLightbox,
        goToNext,
        goToPrevious,
        goToImage,
      }}
    >
      {children}
    </LightboxContext.Provider>
  );
};

export const useLightboxContext = () => {
  const context = useContext(LightboxContext);

  if (!context) {
    throw new Error("useLightboxContext must be used within LightboxProvider");
  }

  return context;
};