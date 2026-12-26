// Các số ở owner, user, location và room là vị trí trong mảng tương ứng.

export const users = [
  { name: "Nguyễn An", email: "an@example.com", phone: "0901234567", gender: true },
  { name: "Trần Bình", email: "binh@example.com", phone: "0912345678", gender: true },
  { name: "Lê Chi", email: "chi@example.com", phone: "0923456789", gender: false },
];

export const locations = [
  { tenViTri: "Quận 1", tinhThanh: "Hồ Chí Minh", quocGia: "Việt Nam" },
  { tenViTri: "Hoàn Kiếm", tinhThanh: "Hà Nội", quocGia: "Việt Nam" },
  { tenViTri: "Hồ Xuân Hương", tinhThanh: "Đà Lạt", quocGia: "Việt Nam" },
  { tenViTri: "Mỹ Khê", tinhThanh: "Đà Nẵng", quocGia: "Việt Nam" },
  { tenViTri: "Phố cổ", tinhThanh: "Hội An", quocGia: "Việt Nam" },
  { tenViTri: "Dương Đông", tinhThanh: "Phú Quốc", quocGia: "Việt Nam" },
];

const basic = { wifi: true, dieuHoa: true, tivi: true };
const family = { ...basic, bep: true, mayGiat: true, banLa: true, banUi: true, doXe: true };
const resort = { ...basic, hoBoi: true, doXe: true };

const size = (khach, phongNgu, giuong, phongTam) => ({ khach, phongNgu, giuong, phongTam });

export const rooms = [
  { tenPhong: "Căn hộ ven sông Sài Gòn", moTa: "Ban công nhìn ra sông, gần chợ Bến Thành.", giaTien: 850000, location: 0, owner: 0, ...size(4, 2, 2, 1), ...family },
  { tenPhong: "Phòng studio trung tâm", moTa: "Đi bộ tới phố đi bộ Nguyễn Huệ.", giaTien: 550000, location: 0, owner: 1, ...size(2, 1, 1, 1), ...basic },
  { tenPhong: "Nhà nguyên căn Đa Kao", moTa: "Yên tĩnh, có sân nhỏ.", giaTien: 1500000, location: 0, owner: 2, ...size(8, 4, 5, 3), ...family },
  { tenPhong: "Căn hộ phố cổ Hà Nội", moTa: "Tầng ba, cách hồ Gươm vài phút đi bộ.", giaTien: 700000, location: 1, owner: 0, ...size(3, 1, 2, 1), ...basic },
  { tenPhong: "Phòng gác mái Hàng Bạc", moTa: "Phòng nhỏ, nhiều ánh sáng.", giaTien: 420000, location: 1, owner: 1, ...size(2, 1, 1, 1), ...basic },
  { tenPhong: "Nhà gỗ đồi thông", moTa: "Giữa đồi thông, có bếp nướng ngoài trời.", giaTien: 1200000, location: 2, owner: 2, ...size(6, 3, 3, 2), ...family },
  { tenPhong: "Phòng đôi gần hồ", moTa: "Cửa sổ nhìn ra hồ Xuân Hương.", giaTien: 480000, location: 2, owner: 0, ...size(2, 1, 1, 1), ...basic },
  { tenPhong: "Homestay vườn dâu", moTa: null, giaTien: 390000, location: 2, owner: 1, ...size(4, 2, 2, 1), wifi: true, doXe: true },
  { tenPhong: "Căn hộ biển Mỹ Khê", moTa: "Bước ra là tới bãi biển.", giaTien: 990000, location: 3, owner: 2, ...size(4, 2, 2, 2), ...resort },
  { tenPhong: "Phòng view cầu Rồng", moTa: "Xem cầu phun lửa ngay từ ban công.", giaTien: 650000, location: 3, owner: 0, ...size(2, 1, 1, 1), ...basic },
  { tenPhong: "Villa ba phòng ngủ", moTa: "Hồ bơi riêng, hợp nhóm bạn.", giaTien: 3200000, location: 3, owner: 1, ...size(10, 3, 6, 4), ...family, hoBoi: true },
  { tenPhong: "Nhà cổ đèn lồng", moTa: "Nhà gỗ trong khu phố cổ.", giaTien: 780000, location: 4, owner: 2, ...size(4, 2, 2, 1), ...basic },
  { tenPhong: "Phòng bên ruộng lúa", moTa: "Có xe đạp cho khách mượn.", giaTien: 450000, location: 4, owner: 0, ...size(2, 1, 1, 1), ...basic },
  { tenPhong: "Bungalow sát biển", moTa: "Ngắm hoàng hôn ngay trước cửa.", giaTien: 1350000, location: 5, owner: 1, ...size(2, 1, 1, 1), ...resort },
  { tenPhong: "Căn hộ gia đình Phú Quốc", moTa: "Gần chợ đêm Dương Đông.", giaTien: 1100000, location: 5, owner: 2, ...size(6, 2, 4, 2), ...family },
];

// from và to là số ngày so với hôm nay. Đơn không có review là đơn chưa bình luận.
export const bookings = [
  { user: 1, room: 0, from: -60, to: -57, guests: 2, review: { sao: 5, noiDung: "Phòng sạch, view sông rất đẹp." } },
  { user: 2, room: 0, from: -50, to: -48, guests: 3, review: { sao: 4, noiDung: "Vị trí tiện, buổi tối hơi ồn." } },
  { user: 0, room: 1, from: -45, to: -43, guests: 2, review: { sao: 4, noiDung: "Phòng nhỏ nhưng đủ tiện nghi." } },
  { user: 0, room: 5, from: -40, to: -36, guests: 5, review: { sao: 5, noiDung: "Không khí trong lành, chủ nhà nhiệt tình." } },
  { user: 1, room: 5, from: -30, to: -28, guests: 4, review: { sao: 5, noiDung: "Sẽ quay lại vào mùa hoa." } },
  { user: 2, room: 6, from: -25, to: -23, guests: 1, review: { sao: 3, noiDung: "Phòng ổn, nước nóng hơi yếu." } },
  { user: 1, room: 8, from: -20, to: -17, guests: 4, review: { sao: 5, noiDung: "Ra biển chỉ mất một phút." } },
  { user: 0, room: 13, from: -14, to: -11, guests: 2, review: { sao: 4, noiDung: "Hoàng hôn đẹp đúng như mô tả." } },
  { user: 2, room: 9, from: -7, to: -5, guests: 2 },
  { user: 1, room: 0, from: 7, to: 10, guests: 2 },
  { user: 2, room: 0, from: 10, to: 13, guests: 4 },
  { user: 0, room: 14, from: 20, to: 25, guests: 5 },
];
