import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/auth-context.js";
import { Avatar } from "./Avatar.jsx";

const LINKS = [
  { to: "/chuyen-di", label: "Chuyến đi của tôi" },
  { to: "/cho-thue", label: "Phòng của tôi" },
  { to: "/ho-so", label: "Hồ sơ của tôi" },
];
const ADMIN_LINK = { to: "/quan-tri", label: "Quản trị" };

export function UserMenu() {
  const { user, signout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const links = user.role === "ADMIN" ? [...LINKS, ADMIN_LINK] : LINKS;

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!ref.current.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="user-menu" ref={ref}>
      <button
        type="button"
        className="user-menu__toggle"
        aria-label={`Tài khoản ${user.name}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="user-menu__name">{user.name}</span>
        <Avatar user={user} size={36} />
      </button>
      {open && (
        <ul className="user-menu__list">
          {links.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} onClick={() => setOpen(false)}>
                {label}
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={signout}>
              Đăng xuất
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
