import { Navigate, Route, Routes } from "react-router";
import { GuestOnly } from "./auth/GuestOnly.jsx";
import { RequireAdmin } from "./auth/RequireAdmin.jsx";
import { RequireAuth } from "./auth/RequireAuth.jsx";
import { Layout } from "./components/Layout.jsx";
import { AdminBookingsPage } from "./pages/admin/AdminBookingsPage.jsx";
import { AdminLayout } from "./pages/admin/AdminLayout.jsx";
import { AdminLocationsPage } from "./pages/admin/AdminLocationsPage.jsx";
import { AdminRoomsPage } from "./pages/admin/AdminRoomsPage.jsx";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage.jsx";
import { CreateRoomPage } from "./pages/CreateRoomPage.jsx";
import { EditRoomPage } from "./pages/EditRoomPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { MyRoomsPage } from "./pages/MyRoomsPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { RoomBookingsPage } from "./pages/RoomBookingsPage.jsx";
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
          <Route path="/cho-thue" element={<MyRoomsPage />} />
          <Route path="/cho-thue/them" element={<CreateRoomPage />} />
          <Route path="/cho-thue/:id" element={<EditRoomPage />} />
          <Route path="/cho-thue/:id/don-dat" element={<RoomBookingsPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="/quan-tri" element={<AdminLayout />}>
              <Route index element={<Navigate to="nguoi-dung" replace />} />
              <Route path="nguoi-dung" element={<AdminUsersPage />} />
              <Route path="vi-tri" element={<AdminLocationsPage />} />
              <Route path="phong" element={<AdminRoomsPage />} />
              <Route path="don-dat" element={<AdminBookingsPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
