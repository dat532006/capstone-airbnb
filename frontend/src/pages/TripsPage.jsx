import { useState } from "react";
import { Link } from "react-router";
import { api } from "../api/client.js";
import { useAuth } from "../auth/auth-context.js";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { EditBookingDialog } from "../components/EditBookingDialog.jsx";
import { Photo } from "../components/Photo.jsx";
import { FetchView } from "../components/Status.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { countNights, formatDay, getToday, toDay } from "../utils/dates.js";
import { formatMoney } from "../utils/money.js";

const isUpcoming = ({ ngayDen }) => toDay(ngayDen) > getToday();

// Sắp tới: chuyến gần nhất trước. Đã qua: chuyến vừa đi trước.
const TABS = [
  {
    label: "Sắp tới",
    empty: "Bạn chưa có chuyến đi nào sắp tới.",
    select: (bookings) =>
      bookings.filter(isUpcoming).sort((a, b) => a.ngayDen.localeCompare(b.ngayDen)),
  },
  {
    label: "Đang ở và đã qua",
    empty: "Bạn chưa ở phòng nào.",
    select: (bookings) =>
      bookings
        .filter((booking) => !isUpcoming(booking))
        .sort((a, b) => b.ngayDen.localeCompare(a.ngayDen)),
  },
];

function Trip({ booking, onEdit, onCancel }) {
  const { maPhong, phong, ngayDen, ngayDi, soLuongKhach, giaTien } = booking;
  const nights = countNights(toDay(ngayDen), toDay(ngayDi));
  return (
    <li className="trip">
      <Photo path={phong.hinhAnh} alt="" />
      <div className="trip__body">
        <h2>
          <Link to={`/phong/${maPhong}`}>{phong.tenPhong}</Link>
        </h2>
        <p>
          {formatDay(ngayDen)} đến {formatDay(ngayDi)}, {soLuongKhach} khách
        </p>
        <p className="hint">
          {nights} đêm, tổng {formatMoney(giaTien * nights)}
        </p>
        <div className="actions">
          {isUpcoming(booking) && (
            <>
              <button type="button" className="button" onClick={onEdit}>
                Sửa
              </button>
              <button type="button" className="button" onClick={onCancel}>
                Huỷ
              </button>
            </>
          )}
          {toDay(ngayDi) <= getToday() && (
            <Link to={`/phong/${maPhong}#binh-luan`} className="button">
              Viết bình luận
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

export function TripsPage() {
  const { user } = useAuth();
  const bookings = useFetch(`/dat-phong/lay-theo-nguoi-dung/${user.id}`);
  const [tab, setTab] = useState(TABS[0]);
  const [dialog, setDialog] = useState(null);
  const closeDialog = () => setDialog(null);

  const finish = () => {
    closeDialog();
    bookings.reload();
  };
  const cancel = async () => {
    await api.delete(`/dat-phong/${dialog.booking.id}`);
    finish();
  };

  return (
    <div className="page">
      <title>Chuyến đi của tôi | Capstone Airbnb</title>
      <h1>Chuyến đi của tôi</h1>
      <div className="actions">
        {TABS.map((item) => (
          <button
            key={item.label}
            type="button"
            className="button button--tab"
            aria-pressed={item === tab}
            onClick={() => setTab(item)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <FetchView request={bookings}>
        {(items) => {
          const trips = tab.select(items);
          if (trips.length === 0) {
            return (
              <div className="status">
                <p>{tab.empty}</p>
                <Link to="/tim-phong" className="button button--primary">
                  Tìm phòng
                </Link>
              </div>
            );
          }
          return (
            <ul className="trip-list">
              {trips.map((booking) => (
                <Trip
                  key={booking.id}
                  booking={booking}
                  onEdit={() => setDialog({ type: "edit", booking })}
                  onCancel={() => setDialog({ type: "cancel", booking })}
                />
              ))}
            </ul>
          );
        }}
      </FetchView>
      {dialog?.type === "edit" && (
        <EditBookingDialog booking={dialog.booking} onSaved={finish} onClose={closeDialog} />
      )}
      {dialog?.type === "cancel" && (
        <ConfirmDialog
          title="Huỷ đơn đặt phòng?"
          description={`${dialog.booking.phong.tenPhong}, ${formatDay(dialog.booking.ngayDen)} đến ${formatDay(dialog.booking.ngayDi)}. Không thể khôi phục đơn sau khi huỷ.`}
          confirmLabel="Huỷ đơn"
          onConfirm={cancel}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
