import { Route, Routes } from "react-router";
import { GuestOnly } from "./auth/GuestOnly.jsx";
import { RequireAuth } from "./auth/RequireAuth.jsx";
import { Layout } from "./components/Layout.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { SigninPage } from "./pages/SigninPage.jsx";
import { SignupPage } from "./pages/SignupPage.jsx";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route element={<GuestOnly />}>
          <Route path="/dang-nhap" element={<SigninPage />} />
          <Route path="/dang-ky" element={<SignupPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/ho-so" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
