import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PrivateRoute({ roles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated && !user) return <Navigate to="/login" replace />;

  // Case-insensitive checking loop ensures capitalization bugs NEVER crash your routing
  if (roles) {
    const userRoleLower = user.role?.toLowerCase();
    const hasRequiredRole = roles.some(role => role.toLowerCase() === userRoleLower);

    if (!hasRequiredRole) {
      return <Navigate to="/" replace />;
    }
  }

  return <Outlet />;
}