import { Navigate } from "react-router-dom";

interface Props {
  children: React.ReactNode;
}

export default function UserProtectedRoute({
  children,
}: Props) {
  const userInfo = JSON.parse(
    localStorage.getItem("userInfo") || "null"
  );

  return userInfo ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" replace />
  );
}