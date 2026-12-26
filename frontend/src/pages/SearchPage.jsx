import { Link, useSearchParams } from "react-router";
import { Pagination } from "../components/Pagination.jsx";
import { RoomCard } from "../components/RoomCard.jsx";
import { SearchForm } from "../components/SearchForm.jsx";
import { FetchView } from "../components/Status.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { formatDay } from "../utils/dates.js";
import { toPage, toSearchPath } from "../utils/search.js";
import { readStay, toQuery } from "../utils/stay.js";

const describe = (params) => {
  const { ngayDen, ngayDi } = readStay(params);
  if (ngayDen && ngayDi) return `Phòng trống từ ${formatDay(ngayDen)} đến ${formatDay(ngayDi)}`;
  if (params.get("maViTri")) return "Phòng theo vị trí";
  if (params.get("keyword")) return `Phòng có tên chứa "${params.get("keyword")}"`;
  return "Tất cả phòng";
};

export function SearchPage() {
  const [params] = useSearchParams();
  const locations = useFetch("/vi-tri");
  const rooms = useFetch(toSearchPath(params));
  const title = describe(params);
  return (
    <div className="page">
      <title>{`${title} | Capstone Airbnb`}</title>
      <SearchForm key={params.toString()} locations={locations.data ?? []} params={params} />
      <section>
        <h1>{title}</h1>
        <FetchView request={rooms}>
          {(result) => {
            const { data, ...paging } = toPage(result);
            return (
              <>
                <p className="hint">{paging.totalRow} phòng</p>
                {data.length > 0 ? (
                  <div className="room-grid">
                    {data.map((room) => (
                      <RoomCard key={room.id} room={room} query={toQuery(readStay(params))} />
                    ))}
                  </div>
                ) : (
                  <div className="status">
                    <p>Không có phòng phù hợp. Hãy thử ngày khác hoặc nơi khác.</p>
                    <Link to="/tim-phong" className="button">
                      Xem tất cả phòng
                    </Link>
                  </div>
                )}
                <Pagination {...paging} />
              </>
            );
          }}
        </FetchView>
      </section>
    </div>
  );
}
