import type { LightboxViewerProps } from "../../types/lightbox";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";

const LightboxViewer = ({
  image,
  index,
  total,
  onClose,
  onNext,
  onPrevious,
}: LightboxViewerProps) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  return (
    <div className="relative flex items-center justify-center">
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white transition-all duration-200 hover:bg-black/80 hover:scale-105"
      >
        <X size={24} />
      </button>

      <button
        type="button"
        onClick={onPrevious}
        aria-label="Previous image"
        disabled={total <= 1}
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white transition-all duration-200 hover:bg-black/80 hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft size={28} />
      </button>

      <img
        src={image.url}
        alt={image.alt || "Image"}
        className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl select-none"
      />

      {total > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-4 py-2 text-sm font-medium text-white">
          {index + 1} / {total}
        </div>
      )}

      <button
        type="button"
        onClick={onNext}
        aria-label="Next image"
        disabled={total <= 1}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white transition-all duration-200 hover:bg-black/80 hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight size={28} />
      </button>
    </div>
  );
};

export default LightboxViewer;