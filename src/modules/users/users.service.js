import { Prisma } from "@prisma/client";
import { AppError } from "../../common/app-error.js";
import { mapDatabaseErrors } from "../../common/database-errors.js";
import { discardImage, replaceImage } from "../../common/image-storage/index.js";
import { hashPassword } from "../../common/password.js";
import { assertOwnerOrAdmin } from "../../common/permissions.js";
import { prisma } from "../../common/prisma.js";
import { searchIds, searchPage } from "../../common/search.js";
import { toUserResponse } from "./users.mapper.js";

const TABLE = Prisma.sql`nguoi_dung`;
const NAME = { table: TABLE, text: Prisma.sql`name` };
// Xuống dòng giữa hai cột để từ khoá không khớp nhầm phần cuối tên với phần đầu email.
const NAME_AND_EMAIL = { table: TABLE, text: Prisma.sql`concat_ws(chr(10), name, email)` };

const emailTaken = () => new AppError(409, "Email đã tồn tại");
const userNotFound = () => new AppError(404, "Không tìm thấy người dùng");

const findUsers = async (where) => {
  const users = await prisma.nguoiDung.findMany({ where, orderBy: { id: "desc" } });
  return users.map(toUserResponse);
};

export const listUsers = () => findUsers({});

export const searchUserPage = (query) => searchPage(NAME_AND_EMAIL, query, findUsers);

export const searchUsersByName = async (name) => {
  const { ids } = await searchIds(NAME, name);
  return findUsers({ id: { in: ids } });
};

// Kiểm tra quyền trước khi tìm, để người lạ không biết id nào có thật.
export const getUser = async (actor, id) => {
  assertOwnerOrAdmin(actor, id);
  const user = await prisma.nguoiDung.findUnique({ where: { id } });
  if (!user) throw userNotFound();
  return toUserResponse(user);
};

export const createUser = async ({ password, ...profile }) => {
  const data = { ...profile, password: await hashPassword(password) };
  const user = await mapDatabaseErrors(prisma.nguoiDung.create({ data }), { P2002: emailTaken() });
  return toUserResponse(user);
};

export const updateUser = async (actor, id, data) => {
  assertOwnerOrAdmin(actor, id);
  if (actor.id === id && data.role && data.role !== actor.role) {
    throw new AppError(409, "Bạn không thể tự hạ quyền của mình");
  }
  const user = await mapDatabaseErrors(prisma.nguoiDung.update({ where: { id }, data }), {
    P2002: emailTaken(),
    P2025: userNotFound(),
  });
  return toUserResponse(user);
};

export const deleteUser = async (actor, id) => {
  if (actor.id === id) throw new AppError(409, "Bạn không thể tự xoá tài khoản của mình");
  const { avatar } = await mapDatabaseErrors(prisma.nguoiDung.delete({ where: { id } }), {
    P2003: new AppError(409, "Người dùng đang có phòng, đơn đặt hoặc bình luận nên không xoá được"),
    P2025: userNotFound(),
  });
  await discardImage(avatar);
};

export const updateAvatar = async ({ id, avatar: currentUrl }, image) => {
  const user = await replaceImage({
    kind: "avatar",
    image,
    currentUrl,
    saveUrl: (avatar) =>
      mapDatabaseErrors(prisma.nguoiDung.update({ where: { id }, data: { avatar } }), {
        P2025: userNotFound(),
      }),
  });
  return toUserResponse(user);
};
