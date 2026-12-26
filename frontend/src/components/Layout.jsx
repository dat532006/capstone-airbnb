import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router";
import { Header } from "./Header.jsx";

export function Layout() {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();

  // Mở trang mới thì lên đầu trang. Bấm Back thì để trình duyệt tự giữ vị trí cũ.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, search, navigationType]);

  return (
    <>
      <Header />
      <main className="main">
        <Outlet />
      </main>
    </>
  );
}
