import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  const userInfo = JSON.parse(
    localStorage.getItem("userInfo") || "null"
  );

  if (!userInfo) {
    return <Navigate to="/admin" replace />;
  }

  if (userInfo.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}