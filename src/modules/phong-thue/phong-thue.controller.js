import { sendSuccess } from "../../common/response.js";
import * as roomsService from "./phong-thue.service.js";

export const list = async (req, res) => {
  sendSuccess(res, 200, "Lấy danh sách phòng thành công", await roomsService.listRooms());
};

export const listByLocation = async (req, res) => {
  const rooms = await roomsService.listRoomsByLocation(res.locals.query.maViTri);
  sendSuccess(res, 200, "Lấy phòng theo vị trí thành công", rooms);
};

export const searchPage = async (req, res) => {
  const page = await roomsService.searchRoomPage(res.locals.query);
  sendSuccess(res, 200, "Tìm phòng thành công", page);
};

export const listAvailable = async (req, res) => {
  const page = await roomsService.findAvailableRooms(res.locals.query);
  sendSuccess(res, 200, "Tìm phòng trống thành công", page);
};

export const listBookedRanges = async (req, res) => {
  const ranges = await roomsService.listBookedRanges(res.locals.params.id);
  sendSuccess(res, 200, "Lấy lịch đã đặt thành công", ranges);
};

export const getById = async (req, res) => {
  const room = await roomsService.getRoom(res.locals.params.id);
  sendSuccess(res, 200, "Lấy phòng thành công", room);
};

export const create = async (req, res) => {
  const room = await roomsService.createRoom(res.locals.user, res.locals.body);
  sendSuccess(res, 201, "Thêm phòng thành công", room);
};

export const update = async (req, res) => {
  const { user, params, body } = res.locals;
  const room = await roomsService.updateRoom(user, params.id, body);
  sendSuccess(res, 200, "Cập nhật phòng thành công", room);
};

export const remove = async (req, res) => {
  const { user, params } = res.locals;
  await roomsService.deleteRoom(user, params.id);
  sendSuccess(res, 200, "Xoá phòng thành công", { id: params.id });
};

export const uploadImage = async (req, res) => {
  const { user, query, image } = res.locals;
  const room = await roomsService.updateRoomImage(user, query.maPhong, image);
  sendSuccess(res, 200, "Cập nhật ảnh phòng thành công", room);
};
