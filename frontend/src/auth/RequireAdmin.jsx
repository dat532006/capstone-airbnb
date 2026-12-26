import { Outlet } from "react-router";
import { Forbidden } from "../components/Forbidden.jsx";
import { useAuth } from "./auth-context.js";

// Đặt bên trong RequireAuth. Chỉ để dễ dùng, server vẫn kiểm tra quyền ở từng API.
export function RequireAdmin() {
  const { user } = useAuth();
  return user.role === "ADMIN" ? <Outlet /> : <Forbidden />;
}
