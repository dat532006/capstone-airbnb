import { useState } from "react";
import { Link } from "react-router";
import { api } from "../api/client.js";
import { formatMoney } from "../utils/money.js";
import { ConfirmDialog } from "./ConfirmDialog.jsx";
import { ListPage } from "./ListPage.jsx";
import { Photo } from "./Photo.jsx";

const HOST_COLUMN = { label: "Chủ phòng", render: ({ nguoiTao }) => nguoiTao.name };

// Danh sách phòng cho chủ phòng và admin. Các prop còn lại được chuyển cho ListPage.
export function RoomList({ request, showHost, ...listProps }) {
  const [deleting, setDeleting] = useState(null);

  const remove = async () => {
    await api.delete(`/phong-thue/${deleting.id}`);
    setDeleting(null);
    request.reload();
  };

  const columns = [
    {
      label: "Phòng",
      render: ({ id, tenPhong, hinhAnh }) => (
        <Link to={`/phong/${id}`} className="with-photo">
          <Photo path={hinhAnh} alt="" />
          {tenPhong}
        </Link>
      ),
    },
    { label: "Vị trí", render: ({ viTri }) => `${viTri.tenViTri}, ${viTri.tinhThanh}` },
    ...(showHost ? [HOST_COLUMN] : []),
    { label: "Giá mỗi đêm", render: ({ giaTien }) => formatMoney(giaTien) },
    {
      label: "Thao tác",
      render: (room) => (
        <div className="actions">
          <Link to={`/cho-thue/${room.id}`}>Sửa</Link>
          <Link to={`/cho-thue/${room.id}/don-dat`}>Đơn đặt</Link>
          <button type="button" className="link-button" onClick={() => setDeleting(room)}>
            Xoá
          </button>
        </div>
      ),
    },
  ];
  return (
    <>
      <ListPage request={request} columns={columns} {...listProps} />
      {deleting && (
        <ConfirmDialog
          title="Xoá phòng?"
          description={`${deleting.tenPhong}. Không thể khôi phục phòng sau khi xoá.`}
          confirmLabel="Xoá phòng"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
