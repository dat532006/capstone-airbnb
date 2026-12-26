import { Link } from "react-router";
import { Photo } from "../components/Photo.jsx";
import { RoomCard } from "../components/RoomCard.jsx";
import { SearchForm } from "../components/SearchForm.jsx";
import { FetchView } from "../components/Status.jsx";
import { useFetch } from "../hooks/useFetch.js";

export function HomePage() {
  const locations = useFetch("/vi-tri");
  const rooms = useFetch("/phong-thue/phan-trang-tim-kiem?pageSize=8");
  return (
    <div className="page">
      <title>Capstone Airbnb</title>
      <h1 className="page__lead">Tìm chỗ ở cho chuyến đi tới</h1>
      <SearchForm locations={locations.data ?? []} />
      <section>
        <h2>Chọn nơi muốn đến</h2>
        <FetchView request={locations}>
          {(items) =>
            items.length > 0 ? (
              <ul className="location-list">
                {items.map(({ id, tenViTri, tinhThanh, hinhAnh }) => (
                  <li key={id}>
                    <Link to={`/tim-phong?maViTri=${id}`} className="location-card">
                      <Photo path={hinhAnh} alt="" />
                      <strong>{tinhThanh}</strong>
                      <span className="hint">{tenViTri}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="hint">Chưa có vị trí nào.</p>
            )
          }
        </FetchView>
      </section>
      <section>
        <div className="section-title">
          <h2>Phòng mới đăng</h2>
          <Link to="/tim-phong">Xem tất cả</Link>
        </div>
        <FetchView request={rooms}>
          {({ data }) =>
            data.length > 0 ? (
              <div className="room-grid">
                {data.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            ) : (
              <p className="hint">Chưa có phòng nào.</p>
            )
          }
        </FetchView>
      </section>
    </div>
  );
}
