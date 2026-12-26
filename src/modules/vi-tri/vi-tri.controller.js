import { sendSuccess } from "../../common/response.js";
import * as locationsService from "./vi-tri.service.js";

export const list = async (req, res) => {
  const locations = await locationsService.listLocations();
  sendSuccess(res, 200, "Lấy danh sách vị trí thành công", locations);
};

export const searchPage = async (req, res) => {
  const page = await locationsService.searchLocationPage(res.locals.query);
  sendSuccess(res, 200, "Tìm vị trí thành công", page);
};

export const getById = async (req, res) => {
  const location = await locationsService.getLocation(res.locals.params.id);
  sendSuccess(res, 200, "Lấy vị trí thành công", location);
};

export const create = async (req, res) => {
  const location = await locationsService.createLocation(res.locals.body);
  sendSuccess(res, 201, "Thêm vị trí thành công", location);
};

export const update = async (req, res) => {
  const { params, body } = res.locals;
  const location = await locationsService.updateLocation(params.id, body);
  sendSuccess(res, 200, "Cập nhật vị trí thành công", location);
};

export const remove = async (req, res) => {
  const { id } = res.locals.params;
  await locationsService.deleteLocation(id);
  sendSuccess(res, 200, "Xoá vị trí thành công", { id });
};

export const uploadImage = async (req, res) => {
  const { query, image } = res.locals;
  const location = await locationsService.updateLocationImage(query.maViTri, image);
  sendSuccess(res, 200, "Cập nhật ảnh vị trí thành công", location);
};
