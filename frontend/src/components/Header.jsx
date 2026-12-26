import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/auth-context.js";
import { toQuery } from "../utils/stay.js";
import { UserMenu } from "./UserMenu.jsx";

export function Header() {
  const { status } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Các trang quản trị cũng dùng keyword trên URL, nhưng cho ô tìm kiếm riêng của chúng.
  const keyword = (pathname === "/tim-phong" && params.get("keyword")) || "";

  const search = (event) => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("keyword").trim();
    navigate(`/tim-phong${toQuery({ keyword: text })}`);
  };

  return (
    <header className="header">
      <Link to="/" className="header__brand">
        <img src="/favicon.svg" alt="" width="32" height="32" />
        <span>Capstone Airbnb</span>
      </Link>
      <search className="header__search">
        <form onSubmit={search}>
          <input
            key={keyword}
            type="search"
            name="keyword"
            defaultValue={keyword}
            placeholder="Tìm theo tên phòng"
            aria-label="Tìm theo tên phòng"
            maxLength={255}
          />
        </form>
      </search>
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
