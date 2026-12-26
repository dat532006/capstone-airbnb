import { Outlet } from "react-router";
import { Header } from "./Header.jsx";

export function Layout() {
  return (
    <>
      <Header />
      <main className="main">
        <Outlet />
      </main>
    </>
  );
}
