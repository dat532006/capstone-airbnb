import { useState } from "react";
import { Link, useLocation } from "react-router";
import { api } from "../api/client.js";
import { ImageUpload } from "../components/ImageUpload.jsx";
import { OwnedRoom } from "../components/OwnedRoom.jsx";
import { Photo } from "../components/Photo.jsx";
import { RoomForm } from "../components/RoomForm.jsx";

function RoomEditor({ room, onChanged }) {
  const { state } = useLocation();
  const [saved, setSaved] = useState(false);

  const save = async (data) => {
    await api.put(`/phong-thue/${room.id}`, data);
    setSaved(true);
    onChanged();
  };

  return (
    <section className="card-form card-form--wide">
      <title>{`Sửa ${room.tenPhong} | Capstone Airbnb`}</title>
      <h1>Sửa phòng</h1>
      <p>
        <Link to={`/phong/${room.id}`}>Xem trang phòng</Link>
      </p>
      {state?.notice && !room.hinhAnh && <p className="form-notice">{state.notice}</p>}
      <Photo path={room.hinhAnh} alt={`Ảnh ${room.tenPhong}`} />
      <ImageUpload
        path={`/phong-thue/upload-hinh-phong?maPhong=${room.id}`}
        label="Đổi ảnh phòng"
        onUploaded={onChanged}
      />
      <RoomForm
        room={room}
        submitLabel="Lưu thay đổi"
        onSubmit={save}
        onChange={() => setSaved(false)}
      />
      <output className="form-saved">{saved && "Đã lưu thay đổi"}</output>
    </section>
  );
}

export function EditRoomPage() {
  return (
    <OwnedRoom>
      {(room, reload) => <RoomEditor key={room.id} room={room} onChanged={reload} />}
    </OwnedRoom>
  );
}
