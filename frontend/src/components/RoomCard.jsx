import { Link } from "react-router";
import { formatMoney } from "../utils/money.js";
import { Photo } from "./Photo.jsx";

// query giữ lại ngày và số khách đang tìm, để trang phòng điền sẵn.
export function RoomCard({ room, query = "" }) {
  const { id, tenPhong, hinhAnh, viTri, khach, giaTien } = room;
  return (
    <Link to={`/phong/${id}${query}`} className="room-card">
      <Photo path={hinhAnh} alt="" />
      <h3>{tenPhong}</h3>
      <p className="hint">
        {viTri.tenViTri}, {viTri.tinhThanh}
      </p>
      <p className="hint">Tối đa {khach} khách</p>
      <p>
        <strong>{formatMoney(giaTien)}</strong> / đêm
      </p>
    </Link>
  );
}
