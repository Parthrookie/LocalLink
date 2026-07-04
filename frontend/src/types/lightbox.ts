import type { ReactNode } from "react";

export interface LightboxImage {
  url: string;
  alt?: string;
}

export interface LightboxState {
  isOpen: boolean;
  images: LightboxImage[];
  activeIndex: number;
}

export interface LightboxContextType extends LightboxState {
  isOpen: boolean;
  images: LightboxImage[];
  activeIndex: number;
  

 openLightbox: (
  images: LightboxImage[],
  index?: number,
  triggerElement?: HTMLElement | null
) => void;
  closeLightbox: () => void;

  goToNext: () => void;
  goToPrevious: () => void;
  goToImage: (index: number) => void;
}

export interface LightboxProviderProps {
  children: ReactNode;
}

export interface LightboxOverlayProps {
  children: React.ReactNode;
  onClose: () => void;
 
}

export interface LightboxViewerProps {
  image: LightboxImage;
  index: number;
  total: number;

  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
  
}