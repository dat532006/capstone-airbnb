import { Link, useLocation } from "react-router";
import { useAuth } from "../auth/auth-context.js";
import { RoomList } from "../components/RoomList.jsx";
import { useFetch } from "../hooks/useFetch.js";

export function MyRoomsPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const rooms = useFetch("/phong-thue");
  // Swagger không có API lọc phòng theo người tạo (D18).
  const myRooms = rooms.data?.filter(({ nguoiTao }) => nguoiTao.id === user.id);
  return (
    <RoomList
      title="Phòng của tôi"
      notice={state?.notice}
      request={{ ...rooms, data: myRooms }}
      action={
        <Link to="/cho-thue/them" className="button button--primary">
          Đăng phòng mới
        </Link>
      }
      empty="Bạn chưa đăng phòng nào."
    />
  );
}
