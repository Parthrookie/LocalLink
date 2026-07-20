import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

interface QuickActionItemProps {
  icon: React.ReactNode;
  label: string;
  badge?: number;
  onClick: () => void;
}

export default function QuickActionItem({
  icon,
  label,
  badge,
  onClick,
}: QuickActionItemProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="group flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left transition-colors duration-150 hover:bg-blue-50/60 hover:shadow-sm"
    >
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
        {icon}

        {!!badge && badge > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] rounded-full bg-red-600 px-1 py-0.5 text-center text-[10px] font-semibold text-white">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </div>

      <span className="flex-1 text-sm font-semibold text-gray-900">
        {label}
      </span>

      <ChevronRight
        size={18}
        className="shrink-0 text-gray-400 transition-transform duration-150 group-hover:translate-x-0.5"
      />
    </motion.button>
  );
}
