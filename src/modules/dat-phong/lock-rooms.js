import { Prisma } from "@prisma/client";

// Gọi trong transaction, trước khi ghi đơn đặt. Các đơn của cùng một phòng sẽ lần lượt chờ nhau.
// Thiếu bước này, nhiều đơn trùng ngày ghi cùng lúc có thể khoá chéo nhau (deadlock):
// dữ liệu vẫn đúng, nhưng người dùng phải chờ nhiều giây rồi nhận lỗi 500 thay vì 409.
// Khi đổi phòng phải khoá cả phòng cũ và phòng mới. Luôn khoá theo thứ tự id tăng dần,
// để hai người đổi chéo phòng cho nhau không chờ lẫn nhau.
export const lockRooms = (tx, roomIds) =>
  tx.$queryRaw`
    SELECT id, khach, gia_tien AS "giaTien" FROM phong
    WHERE id IN (${Prisma.join(roomIds)}) ORDER BY id FOR NO KEY UPDATE`;
