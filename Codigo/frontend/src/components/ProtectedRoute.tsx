import { Navigate } from "react-router-dom";
import { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const token = localStorage.getItem("auth_token");
  const role = localStorage.getItem("auth_role");

  // Verificar se o usuário está autenticado
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Verificar se o usuário tem permissão (administrador ou funcionário)
  if (role !== "administrador" && role !== "funcionario") {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

