import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

interface Props {
  page: string;
  children: React.ReactNode;
}

export default function ProtectedRoute({ page, children }: Props) {
  const { user, hasAccess } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (!hasAccess(page)) return <Navigate to="/sem-acesso" replace />;

  return <>{children}</>;
}