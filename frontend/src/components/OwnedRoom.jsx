import { useParams } from "react-router";
import { useAuth } from "../auth/auth-context.js";
import { useFetch } from "../hooks/useFetch.js";
import { Forbidden } from "./Forbidden.jsx";
import { FetchView } from "./Status.jsx";

// Đọc phòng theo :id trên URL và chỉ hiện nội dung cho chủ phòng hoặc admin.
// children là hàm nhận (room, reload).
export function OwnedRoom({ children }) {
  const { id } = useParams();
  const { user } = useAuth();
  const request = useFetch(`/phong-thue/${encodeURIComponent(id)}`);
  return (
    <FetchView request={request}>
      {(room) =>
        room.nguoiTao.id === user.id || user.role === "ADMIN" ? (
          children(room, request.reload)
        ) : (
          <Forbidden />
        )
      }
    </FetchView>
  );
}
