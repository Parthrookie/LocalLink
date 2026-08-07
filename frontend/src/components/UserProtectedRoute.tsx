import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

interface Props {
  children: React.ReactNode;
}

export default function UserProtectedRoute({ children }: Props) {

  const { user } = useAuth();
  
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}
