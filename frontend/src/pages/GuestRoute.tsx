import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

interface Props {
  children: React.ReactNode;
}

export default function GuestRoute({ children }: Props) {
  const { user } = useAuth();

  return user ? <Navigate to="/profile" replace /> : <>{children}</>;
}
