// Gọi trong transaction, trước khi ghi đơn đặt. Các đơn của cùng một phòng sẽ lần lượt chờ nhau.
// Thiếu bước này, nhiều đơn trùng ngày ghi cùng lúc có thể khoá chéo nhau (deadlock):
// dữ liệu vẫn đúng, nhưng người dùng phải chờ nhiều giây rồi nhận lỗi 500 thay vì 409.
// Trả về false nếu phòng không tồn tại.
export const lockRoom = async (tx, maPhong) => {
  const rows = await tx.$queryRaw`SELECT id FROM phong WHERE id = ${maPhong} FOR NO KEY UPDATE`;
  return rows.length > 0;
};
