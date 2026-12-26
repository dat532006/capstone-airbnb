import { BookingList } from "../components/BookingList.jsx";
import { OwnedRoom } from "../components/OwnedRoom.jsx";
import { useFetch } from "../hooks/useFetch.js";

function RoomBookings({ room }) {
  const bookings = useFetch(`/dat-phong/lay-theo-phong/${room.id}`);
  return (
    <BookingList
      title={`Đơn đặt ${room.tenPhong}`}
      request={bookings}
      empty="Phòng này chưa có đơn đặt nào."
    />
  );
}

export function RoomBookingsPage() {
  return <OwnedRoom>{(room) => <RoomBookings room={room} />}</OwnedRoom>;
}
