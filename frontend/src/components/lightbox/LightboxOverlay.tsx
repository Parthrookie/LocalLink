import type { LightboxOverlayProps } from "../../types/lightbox";

const LightboxOverlay = ({ children, onClose }: LightboxOverlayProps) => {
  return (
   <div
  role="dialog"
  aria-modal="true"
  aria-label="Image viewer"
  onClick={onClose}
  className="fixed inset-0 z-50 flex items-center justify-center p-4"
>
  {/* BACKDROP LAYER (blur - delayed feel) */}
  <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-all  ease-[cubic-bezier(0.16,1,0.3,1)]" />

  {/* CONTENT WRAPPER */}
  <div
    onClick={(e) => e.stopPropagation()}
    className="relative"
  >
    {children}
  </div>
</div>
  );
};

export default LightboxOverlay;