import { Route, Routes } from "react-router";
import { GuestOnly } from "./auth/GuestOnly.jsx";
import { RequireAuth } from "./auth/RequireAuth.jsx";
import { Layout } from "./components/Layout.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { RoomPage } from "./pages/RoomPage.jsx";
import { SearchPage } from "./pages/SearchPage.jsx";
import { SigninPage } from "./pages/SigninPage.jsx";
import { SignupPage } from "./pages/SignupPage.jsx";
import { TripsPage } from "./pages/TripsPage.jsx";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/tim-phong" element={<SearchPage />} />
        <Route path="/phong/:id" element={<RoomPage />} />
        <Route element={<GuestOnly />}>
          <Route path="/dang-nhap" element={<SigninPage />} />
          <Route path="/dang-ky" element={<SignupPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/chuyen-di" element={<TripsPage />} />
          <Route path="/ho-so" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
