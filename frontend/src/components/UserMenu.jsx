import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/auth-context.js";
import { Avatar } from "./Avatar.jsx";

export function UserMenu() {
  const { user, signout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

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
          <li>
            <Link to="/chuyen-di" onClick={() => setOpen(false)}>
              Chuyến đi của tôi
            </Link>
          </li>
          <li>
            <Link to="/ho-so" onClick={() => setOpen(false)}>
              Hồ sơ của tôi
            </Link>
          </li>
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
