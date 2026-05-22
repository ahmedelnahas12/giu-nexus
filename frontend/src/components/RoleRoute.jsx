import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * RoleRoute — renders children only when the logged-in user has one of the
 * required roles. Redirects to /login if unauthenticated, or / if the role
 * doesn't match.
 *
 * Usage:
 *   <Route element={<RoleRoute roles={["recruiter"]} />}>
 *     <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
 *   </Route>
 */
export default function RoleRoute({ roles = [] }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const userRoleLower = user.role?.toLowerCase();
  const allowed = roles.some((r) => r.toLowerCase() === userRoleLower);

  if (!allowed) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
