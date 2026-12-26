import { Link } from "react-router";
import { useAuth } from "../auth/auth-context.js";
import { UserMenu } from "./UserMenu.jsx";

export function Header() {
  const { status } = useAuth();
  return (
    <header className="header">
      <Link to="/" className="header__brand">
        <img src="/favicon.svg" alt="" width="32" height="32" />
        Capstone Airbnb
      </Link>
      {status === "user" && <UserMenu />}
      {status === "guest" && (
        <nav className="header__actions" aria-label="Tài khoản">
          <Link to="/dang-nhap" className="button button--plain">
            Đăng nhập
          </Link>
          <Link to="/dang-ky" className="button button--primary">
            Đăng ký
          </Link>
        </nav>
      )}
    </header>
  );
}
