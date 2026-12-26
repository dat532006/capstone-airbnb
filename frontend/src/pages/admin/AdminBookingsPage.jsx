import { BookingList } from "../../components/BookingList.jsx";
import { useFetch } from "../../hooks/useFetch.js";

export function AdminBookingsPage() {
  return (
    <BookingList
      title="Mọi đơn đặt"
      request={useFetch("/dat-phong")}
      showRoom
      empty="Chưa có đơn đặt nào."
    />
  );
}
