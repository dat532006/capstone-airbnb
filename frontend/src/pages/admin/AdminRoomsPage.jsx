import { RoomList } from "../../components/RoomList.jsx";
import { usePagedList } from "../../hooks/usePagedList.js";

export function AdminRoomsPage() {
  return (
    <RoomList
      title="Quản lý phòng"
      request={usePagedList("/phong-thue")}
      searchLabel="Tìm theo tên phòng"
      showHost
      empty="Không có phòng nào."
    />
  );
}
