import { Prisma } from "@prisma/client";
import { AppError } from "../../common/app-error.js";
import { mapDatabaseErrors } from "../../common/database-errors.js";
import { getToday } from "../../common/dates.js";
import { discardImage, replaceImage } from "../../common/image-storage/index.js";
import { toPage, toSkipTake } from "../../common/pagination.js";
import { assertOwnerOrAdmin } from "../../common/permissions.js";
import { prisma } from "../../common/prisma.js";
import { searchPage } from "../../common/search.js";
import { USER_SUMMARY } from "../../common/selects.js";
import { getLocation, locationNotFound } from "../vi-tri/vi-tri.service.js";

const SEARCH_SOURCE = { table: Prisma.sql`phong`, text: Prisma.sql`ten_phong` };

// Các trường trả cho client: thay maNguoiTao bằng tóm tắt người tạo.
const ROOM_VIEW = {
  omit: { maNguoiTao: true },
  include: {
    viTri: { select: { id: true, tenViTri: true, tinhThanh: true } },
    nguoiTao: USER_SUMMARY,
  },
};

export const roomNotFound = () => new AppError(404, "Không tìm thấy phòng");

const findRooms = (where, paging = {}) =>
  prisma.phong.findMany({ where, orderBy: { id: "desc" }, ...paging, ...ROOM_VIEW });

const saveRoom = (id, data) =>
  mapDatabaseErrors(prisma.phong.update({ where: { id }, data, ...ROOM_VIEW }), {
    P2003: locationNotFound(),
    P2025: roomNotFound(),
  });

export const getOwnedRoom = async (actor, id) => {
  const room = await prisma.phong.findUnique({ where: { id } });
  if (!room) throw roomNotFound();
  assertOwnerOrAdmin(actor, room.maNguoiTao);
  return room;
};

export const listRooms = () => findRooms({});

export const listRoomsByLocation = async (maViTri) => {
  await getLocation(maViTri);
  return findRooms({ maViTri });
};

export const searchRoomPage = (query) => searchPage(SEARCH_SOURCE, query, findRooms);

export const findAvailableRooms = async (query) => {
  const { ngayDen, ngayDi, maViTri, soLuongKhach } = query;
  const where = {
    maViTri,
    khach: { gte: soLuongKhach },
    // Đơn trùng đêm là đơn đến trước ngày mình đi và đi sau ngày mình đến.
    datPhong: { none: { ngayDen: { lt: ngayDi }, ngayDi: { gt: ngayDen } } },
  };
  const [rooms, totalRow] = await Promise.all([
    findRooms(where, toSkipTake(query)),
    prisma.phong.count({ where }),
  ]);
  return toPage(rooms, totalRow, query);
};

export const getRoom = async (id) => {
  const room = await prisma.phong.findUnique({ where: { id }, ...ROOM_VIEW });
  if (!room) throw roomNotFound();
  return room;
};

// API này công khai, nên chỉ trả ngày mà không trả thông tin người đặt.
export const listBookedRanges = async (maPhong) => {
  await getRoom(maPhong);
  return prisma.datPhong.findMany({
    where: { maPhong, ngayDi: { gt: getToday() } },
    select: { ngayDen: true, ngayDi: true },
    orderBy: { ngayDen: "asc" },
  });
};

export const createRoom = (actor, data) =>
  mapDatabaseErrors(
    prisma.phong.create({ data: { ...data, maNguoiTao: actor.id }, ...ROOM_VIEW }),
    { P2003: locationNotFound() },
  );

export const updateRoom = async (actor, id, data) => {
  await getOwnedRoom(actor, id);
  return saveRoom(id, data);
};

export const deleteRoom = async (actor, id) => {
  await getOwnedRoom(actor, id);
  const { hinhAnh } = await mapDatabaseErrors(prisma.phong.delete({ where: { id } }), {
    P2003: new AppError(409, "Phòng đã có đơn đặt hoặc bình luận nên không xoá được"),
    P2025: roomNotFound(),
  });
  await discardImage(hinhAnh);
};

export const updateRoomImage = async (actor, id, image) => {
  const { hinhAnh: currentUrl } = await getOwnedRoom(actor, id);
  return replaceImage({
    kind: "phong",
    image,
    currentUrl,
    saveUrl: (hinhAnh) => saveRoom(id, { hinhAnh }),
  });
};
