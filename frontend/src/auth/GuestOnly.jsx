import { Navigate, Outlet, useLocation } from "react-router";
import { Spinner } from "../components/Status.jsx";
import { useAuth } from "./auth-context.js";

// Đăng nhập xong thì quay lại trang người dùng định mở trước đó.
export function GuestOnly() {
  const { status } = useAuth();
  const { state } = useLocation();

  if (status === "loading") return <Spinner />;
  if (status === "user") return <Navigate to={state?.from ?? "/"} replace />;
  return <Outlet />;
}
