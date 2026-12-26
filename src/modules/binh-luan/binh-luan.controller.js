import { sendSuccess } from "../../common/response.js";
import * as commentsService from "./binh-luan.service.js";

export const list = async (req, res) => {
  const comments = await commentsService.listComments();
  sendSuccess(res, 200, "Lấy danh sách bình luận thành công", comments);
};

export const listByRoom = async (req, res) => {
  const comments = await commentsService.listCommentsByRoom(res.locals.params.maPhong);
  sendSuccess(res, 200, "Lấy bình luận theo phòng thành công", comments);
};

export const create = async (req, res) => {
  const comment = await commentsService.createComment(res.locals.user, res.locals.body);
  sendSuccess(res, 201, "Bình luận thành công", comment);
};

export const update = async (req, res) => {
  const { user, params, body } = res.locals;
  const comment = await commentsService.updateComment(user, params.id, body);
  sendSuccess(res, 200, "Cập nhật bình luận thành công", comment);
};

export const remove = async (req, res) => {
  const { user, params } = res.locals;
  await commentsService.deleteComment(user, params.id);
  sendSuccess(res, 200, "Xoá bình luận thành công", { id: params.id });
};
