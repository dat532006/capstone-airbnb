import { NavLink, Outlet } from "react-router";

const LINKS = [
  { to: "/quan-tri/nguoi-dung", label: "Người dùng" },
  { to: "/quan-tri/vi-tri", label: "Vị trí" },
  { to: "/quan-tri/phong", label: "Phòng" },
  { to: "/quan-tri/don-dat", label: "Đơn đặt" },
];

export function AdminLayout() {
  return (
    <div className="page">
      <nav className="actions" aria-label="Quản trị">
        {LINKS.map(({ to, label }) => (
          <NavLink key={to} to={to} className="button button--tab">
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
