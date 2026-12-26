import { Navigate, Outlet, useLocation } from "react-router";
import { ErrorMessage, Spinner } from "../components/Status.jsx";
import { useAuth } from "./auth-context.js";

export function RequireAuth() {
  const { status, notice, retry } = useAuth();
  const location = useLocation();

  if (status === "loading") return <Spinner />;
  if (status === "error") return <ErrorMessage message={notice} onRetry={retry} />;
  if (status === "guest") {
    return <Navigate to="/dang-nhap" state={{ from: location, notice }} replace />;
  }
  return <Outlet />;
}
