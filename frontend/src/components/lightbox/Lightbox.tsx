// import { useEffect } from "react";

// import { useLightboxContext } from "./LightboxProvider";
// import LightboxOverlay from "./LightboxOverlay";
// import LightboxViewer from "./LightboxViewer";
// import Transition from "../ui/transition/Transition";

// const Lightbox = () => {
//   const {
//     isOpen,
//     images,
//     activeIndex,
//     closeLightbox,
//     goToNext,
//     goToPrevious,
//   } = useLightboxContext();

//   // if (!isOpen) {
//   //   return null;
//   // }

//   const currentImage = images[activeIndex];

//   if (!currentImage) {
//     return null;
//   }

//   useEffect(() => {
//     if (!isOpen) return;

//     const handleKeyDown = (event: KeyboardEvent) => {
//       switch (event.key) {
//         case "Escape":
//           closeLightbox();
//           break;

//         case "ArrowLeft":
//           goToPrevious();
//           break;

//         case "ArrowRight":
//           goToNext();
//           break;
//       }
//     };

//     window.addEventListener("keydown", handleKeyDown);

//     return () => {
//       window.removeEventListener("keydown", handleKeyDown);
//     };
//   }, [isOpen, closeLightbox, goToNext, goToPrevious]);

//   useEffect(() => {
//     if (!isOpen) return;

//     const originalOverflow = document.body.style.overflow;

//     document.body.style.overflow = "hidden";

//     return () => {
//       document.body.style.overflow = originalOverflow;
//     };
//   }, [isOpen]);

//   return (
//     <Transition show={isOpen}>
//     <LightboxOverlay onClose={closeLightbox}>
//       <LightboxViewer
//         image={currentImage}
//         index={activeIndex}
//         total={images.length}
//         onClose={closeLightbox}
//         onNext={goToNext}
//         onPrevious={goToPrevious}
//       />
//     </LightboxOverlay>
//     </Transition>
//   );
// };

// export default Lightbox;

import { useEffect } from "react";
import { useLightboxContext } from "./LightboxProvider";
import LightboxOverlay from "./LightboxOverlay";
import LightboxViewer from "./LightboxViewer";
import Transition from "../ui/transition/Transition";

const Lightbox = () => {
  const {
    isOpen,
    images,
    activeIndex,
    closeLightbox,
    goToNext,
    goToPrevious,
  } = useLightboxContext();

  const currentImage = images[activeIndex] ?? null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "Escape":
          closeLightbox();
          break;
        case "ArrowLeft":
          goToPrevious();
          break;
        case "ArrowRight":
          goToNext();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeLightbox, goToNext, goToPrevious]);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  return (
    <Transition show={isOpen}>
      {currentImage && (
        <LightboxOverlay onClose={closeLightbox}>
          <LightboxViewer
            image={currentImage}
            index={activeIndex}
            total={images.length}
            onClose={closeLightbox}
            onNext={goToNext}
            onPrevious={goToPrevious}
          />
        </LightboxOverlay>
      )}
    </Transition>
  );
};

export default Lightbox;