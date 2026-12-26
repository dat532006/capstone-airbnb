import { env } from "../../src/common/env.js";
import { prisma } from "../../src/common/prisma.js";

export const toDate = (day) => new Date(`${day}T00:00:00Z`);

// Khoá ngoại dùng RESTRICT, nên phải xoá bảng con trước bảng cha.
export const resetDatabase = async () => {
  const name = new URL(env.DATABASE_URL).pathname;
  if (!name.endsWith("_test")) throw new Error(`Không xoá dữ liệu của database ${name}`);
  await prisma.$transaction([
    prisma.binhLuan.deleteMany(),
    prisma.datPhong.deleteMany(),
    prisma.phong.deleteMany(),
    prisma.viTri.deleteMany(),
    prisma.nguoiDung.deleteMany(),
  ]);
};

export const createUserRow = (email, data = {}) =>
  prisma.nguoiDung.create({ data: { name: "Người Dùng", email, password: "hash", ...data } });

export const createLocationRow = (data = {}) =>
  prisma.viTri.create({
    data: { tenViTri: "Hồ Xuân Hương", tinhThanh: "Đà Lạt", quocGia: "Việt Nam", ...data },
  });

export const createBookingRow = (maPhong, maNguoiDung, data) =>
  prisma.datPhong.create({
    data: { maPhong, maNguoiDung, soLuongKhach: 1, giaTien: 500000, ...data },
  });

export const createRoomRow = (maNguoiTao, maViTri, data = {}) =>
  prisma.phong.create({
    data: {
      tenPhong: "Nhà gỗ",
      khach: 4,
      phongNgu: 1,
      giuong: 2,
      phongTam: 1,
      giaTien: 500000,
      maNguoiTao,
      maViTri,
      ...data,
    },
  });
