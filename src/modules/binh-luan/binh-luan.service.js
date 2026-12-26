import { AppError } from "../../common/app-error.js";
import { mapDatabaseErrors } from "../../common/database-errors.js";
import { getToday } from "../../common/dates.js";
import { assertOwnerOrAdmin, forbidden } from "../../common/permissions.js";
import { prisma } from "../../common/prisma.js";
import { USER_SUMMARY } from "../../common/selects.js";
import { getRoom, roomNotFound } from "../phong-thue/phong-thue.service.js";

const COMMENT_VIEW = {
  omit: { maNguoiBinhLuan: true },
  include: { nguoiBinhLuan: USER_SUMMARY },
};

const commentNotFound = () => new AppError(404, "Không tìm thấy bình luận");

const findComments = (where) =>
  prisma.binhLuan.findMany({ where, orderBy: { id: "desc" }, ...COMMENT_VIEW });

const getAuthorId = async (id) => {
  const comment = await prisma.binhLuan.findUnique({
    where: { id },
    select: { maNguoiBinhLuan: true },
  });
  if (!comment) throw commentNotFound();
  return comment.maNguoiBinhLuan;
};

const assertCanReview = async (actor, room) => {
  if (room.nguoiTao.id === actor.id) {
    throw new AppError(403, "Bạn không thể bình luận phòng của chính mình");
  }
  const stay = await prisma.datPhong.findFirst({
    where: { maPhong: room.id, maNguoiDung: actor.id, ngayDi: { lte: getToday() } },
    select: { id: true },
  });
  if (!stay) throw new AppError(403, "Bạn chỉ được bình luận phòng đã ở");
};

export const listComments = () => findComments({});

export const listCommentsByRoom = async (maPhong) => {
  await getRoom(maPhong);
  return findComments({ maPhong });
};

export const createComment = async (actor, data) => {
  await assertCanReview(actor, await getRoom(data.maPhong));
  const query = prisma.binhLuan.create({
    data: { ...data, maNguoiBinhLuan: actor.id },
    ...COMMENT_VIEW,
  });
  return mapDatabaseErrors(query, {
    P2002: new AppError(409, "Bạn đã bình luận phòng này, hãy sửa bình luận cũ"),
    P2003: roomNotFound(),
  });
};

// Admin xoá được nhưng không sửa được lời của người khác.
export const updateComment = async (actor, id, data) => {
  if ((await getAuthorId(id)) !== actor.id) throw forbidden();
  return mapDatabaseErrors(prisma.binhLuan.update({ where: { id }, data, ...COMMENT_VIEW }), {
    P2025: commentNotFound(),
  });
};

export const deleteComment = async (actor, id) => {
  assertOwnerOrAdmin(actor, await getAuthorId(id));
  await mapDatabaseErrors(prisma.binhLuan.delete({ where: { id } }), { P2025: commentNotFound() });
};
