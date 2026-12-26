import { sendSuccess } from "../../common/response.js";
import * as usersService from "./users.service.js";

export const list = async (req, res) => {
  sendSuccess(res, 200, "Lấy danh sách người dùng thành công", await usersService.listUsers());
};

export const searchPage = async (req, res) => {
  const page = await usersService.searchUserPage(res.locals.query);
  sendSuccess(res, 200, "Tìm người dùng thành công", page);
};

export const searchByName = async (req, res) => {
  const users = await usersService.searchUsersByName(res.locals.params.tenNguoiDung);
  sendSuccess(res, 200, "Tìm người dùng thành công", users);
};

export const getById = async (req, res) => {
  const user = await usersService.getUser(res.locals.user, res.locals.params.id);
  sendSuccess(res, 200, "Lấy người dùng thành công", user);
};

export const create = async (req, res) => {
  const user = await usersService.createUser(res.locals.body);
  sendSuccess(res, 201, "Thêm người dùng thành công", user);
};

export const update = async (req, res) => {
  const { user: actor, params, body } = res.locals;
  const user = await usersService.updateUser(actor, params.id, body);
  sendSuccess(res, 200, "Cập nhật người dùng thành công", user);
};

export const remove = async (req, res) => {
  const { id } = res.locals.query;
  await usersService.deleteUser(res.locals.user, id);
  sendSuccess(res, 200, "Xoá người dùng thành công", { id });
};

export const uploadAvatar = async (req, res) => {
  const user = await usersService.updateAvatar(res.locals.user, res.locals.image);
  sendSuccess(res, 200, "Cập nhật avatar thành công", user);
};
