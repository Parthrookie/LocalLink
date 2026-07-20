import { motion } from "framer-motion";
import { LogOut } from "lucide-react";

interface LogoutButtonProps {
  onLogout: () => void;
  className?: string;
}

export default function LogoutButton({
  onLogout,
  className = "",
}: LogoutButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.2 }}
      onClick={onLogout}
      className={`flex items-center gap-1.5 rounded-full border border-blue-200 bg-white/80 px-3.5 py-1.5 text-sm font-medium text-blue-700 shadow-sm backdrop-blur-sm transition-colors duration-200 hover:border-blue-300 hover:bg-blue-50 ${className}`}
    >
      <LogOut size={15} />
      Logout
    </motion.button>
  );
}
