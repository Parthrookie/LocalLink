import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

interface Props {
  children: React.ReactNode;
}

export default function ProviderProtectedRoute({ children }: Props) {
  const { providerToken, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!providerToken) {
    return <Navigate to="/provider-login" replace />;
  }

  return <>{children}</>;
}