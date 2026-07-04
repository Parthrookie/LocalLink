import { useEffect, useState } from "react";

type TransitionStatus = "unmounted" | "entering" | "entered" | "exiting";

interface TransitionProps {
  show: boolean;
  children: React.ReactNode;
  duration?: number;
}

const Transition = ({ show, children, duration = 200 }: TransitionProps) => {
  const [status, setStatus] = useState<TransitionStatus>("unmounted");
  const [rendered, setRendered] = useState(show);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    // OPENING FLOW
    if (show) {
      setRendered(true);
      setStatus("entering");

      // allow DOM paint before switching to entered
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setStatus("entered");
        });
      });
    }

    // CLOSING FLOW
    else if (rendered) {
      setStatus("exiting");

      timeout = setTimeout(() => {
        setRendered(false);
        setStatus("unmounted");
      }, duration);
    }

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [show, duration, rendered]);

  if (!rendered) return null;

  return (
    <div
      style={{
        transitionDuration: `${duration}ms`,
      }}
   className={[
  "fixed inset-0 z-50 flex items-center justify-center",

  "transition-[opacity,transform]",

  "duration-200",

  "ease-[cubic-bezier(0.16,1,0.3,1)]",

  status === "entering" && "opacity-0 scale-[0.96]",
  status === "entered" && "opacity-100 scale-100",
  status === "exiting" && "opacity-0 scale-[0.97]",
]
  .filter(Boolean)
  .join(" ")}
    >
      {children}
    </div>
  );
};

export default Transition;