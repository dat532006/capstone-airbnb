import { sendSuccess } from "../../common/response.js";
import * as bookingsService from "./dat-phong.service.js";

export const list = async (req, res) => {
  const bookings = await bookingsService.listBookings();
  sendSuccess(res, 200, "Lấy danh sách đặt phòng thành công", bookings);
};

export const listByUser = async (req, res) => {
  const { user, params } = res.locals;
  const bookings = await bookingsService.listBookingsByUser(user, params.maNguoiDung);
  sendSuccess(res, 200, "Lấy đơn đặt theo người dùng thành công", bookings);
};

export const listByRoom = async (req, res) => {
  const { user, params } = res.locals;
  const bookings = await bookingsService.listBookingsByRoom(user, params.maPhong);
  sendSuccess(res, 200, "Lấy đơn đặt theo phòng thành công", bookings);
};

export const getById = async (req, res) => {
  const booking = await bookingsService.getBooking(res.locals.user, res.locals.params.id);
  sendSuccess(res, 200, "Lấy đơn đặt phòng thành công", booking);
};

export const create = async (req, res) => {
  const booking = await bookingsService.createBooking(res.locals.user, res.locals.body);
  sendSuccess(res, 201, "Đặt phòng thành công", booking);
};

export const update = async (req, res) => {
  const { user, params, body } = res.locals;
  const booking = await bookingsService.updateBooking(user, params.id, body);
  sendSuccess(res, 200, "Cập nhật đơn đặt phòng thành công", booking);
};

export const remove = async (req, res) => {
  const { user, params } = res.locals;
  await bookingsService.deleteBooking(user, params.id);
  sendSuccess(res, 200, "Huỷ đơn đặt phòng thành công", { id: params.id });
};
