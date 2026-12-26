import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { api } from "../api/client.js";
import { useAuth } from "../auth/auth-context.js";
import { useFetch } from "../hooks/useFetch.js";
import { formatDay } from "../utils/dates.js";
import { formatMoney } from "../utils/money.js";
import { readStay, toQuery } from "../utils/stay.js";
import { BookingForm } from "./BookingForm.jsx";

export function BookingPanel({ room }) {
  const { status } = useAuth();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const booked = useFetch(`/phong-thue/${room.id}/lich-da-dat`);
  const [booking, setBooking] = useState(null);

  const book = async (stay) => {
    if (status !== "user") {
      // Ngày đã chọn nằm trên URL, nên đăng nhập xong form vẫn còn nguyên.
      const from = { pathname, search: toQuery(stay) };
      navigate("/dang-nhap", { state: { from, notice: "Hãy đăng nhập để đặt phòng." } });
      return;
    }
    try {
      setBooking(await api.post("/dat-phong", { maPhong: room.id, ...stay }));
    } finally {
      // Đặt được hay bị trùng lịch thì các ngày đã kín đều vừa thay đổi.
      booked.reload();
    }
  };

  const bookAgain = () => {
    setParams({}, { replace: true });
    setBooking(null);
  };

  const ranges = booked.data ?? [];
  return (
    <aside className="booking-panel" aria-label="Đặt phòng">
      <p className="booking-panel__price">
        <strong>{formatMoney(room.giaTien)}</strong> / đêm
      </p>
      {booking ? (
        <div className="booking-panel__done" role="status">
          <h2>Đã đặt phòng</h2>
          <p>
            {formatDay(booking.ngayDen)} đến {formatDay(booking.ngayDi)}, {booking.soLuongKhach} khách
          </p>
          <Link to="/chuyen-di" className="button button--primary">
            Xem chuyến đi của tôi
          </Link>
          <button type="button" className="button" onClick={bookAgain}>
            Đặt thêm ngày khác
          </button>
        </div>
      ) : (
        <BookingForm
          initial={readStay(params)}
          price={room.giaTien}
          maxGuests={room.khach}
          bookedRanges={ranges}
          submitLabel={status === "user" ? "Đặt phòng" : "Đăng nhập để đặt phòng"}
          onSubmit={book}
        />
      )}
      {ranges.length > 0 && (
        <div>
          <h3>Ngày đã kín</h3>
          <ul className="hint">
            {ranges.map(({ ngayDen, ngayDi }) => (
              <li key={ngayDen}>
                {formatDay(ngayDen)} đến {formatDay(ngayDi)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
