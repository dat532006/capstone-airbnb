import { useState } from "react";
import { Link } from "react-router";
import { api } from "../api/client.js";
import { useAuth } from "../auth/auth-context.js";
import { countNights, formatDay, getToday, toDay } from "../utils/dates.js";
import { formatMoney } from "../utils/money.js";
import { ConfirmDialog } from "./ConfirmDialog.jsx";
import { ListPage } from "./ListPage.jsx";

const ROOM_COLUMN = {
  label: "Phòng",
  render: ({ maPhong, phong }) => <Link to={`/phong/${maPhong}`}>{phong.tenPhong}</Link>,
};

const formatStay = ({ ngayDen, ngayDi }) => `${formatDay(ngayDen)} đến ${formatDay(ngayDi)}`;

const formatTotal = ({ ngayDen, ngayDi, giaTien }) =>
  formatMoney(giaTien * countNights(toDay(ngayDen), toDay(ngayDi)));

// Danh sách đơn cho chủ phòng và admin. Chủ phòng chỉ huỷ được đơn chưa tới ngày đến (BR15).
export function BookingList({ title, request, showRoom, empty }) {
  const { user } = useAuth();
  const [cancelling, setCancelling] = useState(null);
  const canCancel = ({ ngayDen }) => user.role === "ADMIN" || toDay(ngayDen) > getToday();

  const cancel = async () => {
    await api.delete(`/dat-phong/${cancelling.id}`);
    setCancelling(null);
    request.reload();
  };

  const columns = [
    ...(showRoom ? [ROOM_COLUMN] : []),
    { label: "Người đặt", render: ({ nguoiDung }) => nguoiDung.name },
    { label: "Ngày ở", render: formatStay },
    { label: "Số khách", render: ({ soLuongKhach }) => soLuongKhach },
    { label: "Tổng tiền", render: formatTotal },
    {
      label: "Thao tác",
      render: (booking) =>
        canCancel(booking) ? (
          <button type="button" className="link-button" onClick={() => setCancelling(booking)}>
            Huỷ đơn
          </button>
        ) : (
          <span className="hint">Đã tới ngày đến</span>
        ),
    },
  ];
  return (
    <>
      <ListPage title={title} request={request} columns={columns} empty={empty} />
      {cancelling && (
        <ConfirmDialog
          title="Huỷ đơn đặt phòng?"
          description={`Đơn của ${cancelling.nguoiDung.name}, ${formatStay(cancelling)}. Khách sẽ không nhận được thông báo, và không thể khôi phục đơn sau khi huỷ.`}
          confirmLabel="Huỷ đơn"
          onConfirm={cancel}
          onClose={() => setCancelling(null)}
        />
      )}
    </>
  );
}
