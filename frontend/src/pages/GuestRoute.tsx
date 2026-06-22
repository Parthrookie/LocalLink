import { Navigate } from "react-router-dom";

interface Props {
  children: React.ReactNode;
}

export default function GuestRoute({ children }: Props) {
  const userInfo = JSON.parse(
    localStorage.getItem("userInfo") || "null"
  );

  return userInfo ? <Navigate to="/profile" replace /> : <>{children}</>;
}