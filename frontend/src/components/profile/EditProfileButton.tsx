import { motion } from "framer-motion";

interface EditProfileButtonProps {
  onClick: () => void;
  className?: string;
}

export default function EditProfileButton({
  onClick,
  className = "",
}: EditProfileButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`text-sm font-semibold text-blue-600 hover:text-blue-700 ${className}`}
    >
      Edit
    </motion.button>
  );
}
