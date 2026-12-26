import { api } from "../api/client.js";
import { useFetch } from "../hooks/useFetch.js";
import { toDay } from "../utils/dates.js";
import { BookingForm } from "./BookingForm.jsx";
import { Modal } from "./Modal.jsx";
import { FetchView } from "./Status.jsx";

export function EditBookingDialog({ booking, onSaved, onClose }) {
  const { id, maPhong, phong, giaTien, ngayDen, ngayDi, soLuongKhach } = booking;
  const booked = useFetch(`/phong-thue/${maPhong}/lich-da-dat`);

  const save = async (stay) => {
    try {
      await api.put(`/dat-phong/${id}`, { maPhong, ...stay });
    } catch (err) {
      booked.reload();
      throw err;
    }
    onSaved();
  };

  return (
    <Modal labelledBy="edit-booking-title" onClose={onClose}>
      <h2 id="edit-booking-title">Sửa đơn đặt {phong.tenPhong}</h2>
      <FetchView request={booked}>
        {(ranges) => (
          <BookingForm
            initial={{ ngayDen: toDay(ngayDen), ngayDi: toDay(ngayDi), soLuongKhach }}
            price={giaTien}
            maxGuests={phong.khach}
            // Đơn đang sửa cũng nằm trong lịch, không được tính là trùng với chính nó.
            bookedRanges={ranges.filter((range) => range.ngayDen !== ngayDen)}
            submitLabel="Lưu thay đổi"
            onSubmit={save}
          />
        )}
      </FetchView>
    </Modal>
  );
}
