import { AppError, invalidField } from "../../common/app-error.js";
import { isOverlapError, mapDatabaseErrors } from "../../common/database-errors.js";
import { getToday } from "../../common/dates.js";
import { assertOwnerOrAdmin, invalidToken, isAdmin } from "../../common/permissions.js";
import { prisma } from "../../common/prisma.js";
import { USER_SUMMARY } from "../../common/selects.js";
import { getOwnedRoom, roomNotFound } from "../phong-thue/phong-thue.service.js";
import { lockRooms } from "./lock-rooms.js";

const BOOKING_VIEW = {
  include: {
    phong: { select: { id: true, tenPhong: true, hinhAnh: true, khach: true } },
    nguoiDung: USER_SUMMARY,
  },
};

const bookingNotFound = () => new AppError(404, "Không tìm thấy đơn đặt phòng");

const findBookings = (where) =>
  prisma.datPhong.findMany({ where, orderBy: { id: "desc" }, ...BOOKING_VIEW });

// Kèm chủ phòng để kiểm tra quyền, nên không trả thẳng kết quả này cho client.
const findBookingWithHost = async (client, id) => {
  const booking = await client.datPhong.findUnique({
    where: { id },
    include: { phong: { select: { maNguoiTao: true } } },
  });
  if (!booking) throw bookingNotFound();
  return booking;
};

const assertNotStarted = ({ ngayDen }) => {
  if (ngayDen <= getToday()) {
    throw new AppError(409, "Đơn đã tới ngày đến nên không thay đổi được");
  }
};

const pickRoom = (rooms, { maPhong, soLuongKhach }) => {
  const room = rooms.find(({ id }) => id === maPhong);
  if (!room) throw roomNotFound();
  if (soLuongKhach > room.khach) {
    throw invalidField("soLuongKhach", `Phòng chỉ nhận tối đa ${room.khach} khách`);
  }
  return room;
};

const saveInTransaction = async (save) => {
  try {
    // Phòng đã được khoá, nên P2003 chỉ xảy ra khi tài khoản người đặt vừa bị xoá.
    return await mapDatabaseErrors(prisma.$transaction(save), { P2003: invalidToken() });
  } catch (err) {
    if (isOverlapError(err)) {
      throw new AppError(409, "Phòng đã có người đặt trong khoảng ngày này");
    }
    throw err;
  }
};

export const listBookings = () => findBookings({});

export const listBookingsByUser = (actor, maNguoiDung) => {
  assertOwnerOrAdmin(actor, maNguoiDung);
  return findBookings({ maNguoiDung });
};

export const listBookingsByRoom = async (actor, maPhong) => {
  await getOwnedRoom(actor, maPhong);
  return findBookings({ maPhong });
};

export const getBooking = async (actor, id) => {
  const { maNguoiDung, phong } = await findBookingWithHost(prisma, id);
  assertOwnerOrAdmin(actor, maNguoiDung, phong.maNguoiTao);
  const [booking] = await findBookings({ id });
  if (!booking) throw bookingNotFound();
  return booking;
};

export const createBooking = (actor, data) =>
  saveInTransaction(async (tx) => {
    const { giaTien } = pickRoom(await lockRooms(tx, [data.maPhong]), data);
    return tx.datPhong.create({
      data: { ...data, maNguoiDung: actor.id, giaTien },
      ...BOOKING_VIEW,
    });
  });

export const updateBooking = (actor, id, data) =>
  saveInTransaction(async (tx) => {
    // Khoá đơn trước khi đọc, để giá giữ lại luôn khớp với phòng khi hai request sửa cùng lúc.
    await tx.$queryRaw`SELECT id FROM dat_phong WHERE id = ${id} FOR UPDATE`;
    const current = await findBookingWithHost(tx, id);
    assertOwnerOrAdmin(actor, current.maNguoiDung);
    assertNotStarted(current);

    const room = pickRoom(await lockRooms(tx, [current.maPhong, data.maPhong]), data);
    const giaTien = room.id === current.maPhong ? current.giaTien : room.giaTien;
    return tx.datPhong.update({ where: { id }, data: { ...data, giaTien }, ...BOOKING_VIEW });
  });

export const deleteBooking = async (actor, id) => {
  const booking = await findBookingWithHost(prisma, id);
  assertOwnerOrAdmin(actor, booking.maNguoiDung, booking.phong.maNguoiTao);
  if (!isAdmin(actor)) assertNotStarted(booking);
  await mapDatabaseErrors(prisma.datPhong.delete({ where: { id } }), { P2025: bookingNotFound() });
};
