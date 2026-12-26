import { useParams } from "react-router";
import { BookingPanel } from "../components/BookingPanel.jsx";
import { CommentSection } from "../components/CommentSection.jsx";
import { Photo } from "../components/Photo.jsx";
import { FetchView } from "../components/Status.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { AMENITIES } from "../utils/amenities.js";

function RoomDetail({ room }) {
  const amenities = AMENITIES.filter(({ name }) => room[name]);
  return (
    <div className="page">
      <title>{`${room.tenPhong} | Capstone Airbnb`}</title>
      <div className="room-detail">
        <article className="room-detail__info">
          <Photo path={room.hinhAnh} alt={`Ảnh ${room.tenPhong}`} />
          <h1>{room.tenPhong}</h1>
          <p>
            {room.viTri.tenViTri}, {room.viTri.tinhThanh}
          </p>
          <p className="hint">
            {room.khach} khách, {room.phongNgu} phòng ngủ, {room.giuong} giường, {room.phongTam}{" "}
            phòng tắm
          </p>
          <p>
            Chủ phòng: <strong>{room.nguoiTao.name}</strong>
          </p>
          {room.moTa && <p className="long-text">{room.moTa}</p>}
          {amenities.length > 0 && (
            <>
              <h2>Tiện nghi</h2>
              <ul className="amenities">
                {amenities.map(({ name, label }) => (
                  <li key={name}>{label}</li>
                ))}
              </ul>
            </>
          )}
        </article>
        <BookingPanel room={room} />
      </div>
      <CommentSection room={room} />
    </div>
  );
}

export function RoomPage() {
  const { id } = useParams();
  const room = useFetch(`/phong-thue/${encodeURIComponent(id)}`);
  // key để đổi sang phòng khác thì form và thông báo của phòng cũ không còn lại.
  return <FetchView request={room}>{(data) => <RoomDetail key={data.id} room={data} />}</FetchView>;
}
