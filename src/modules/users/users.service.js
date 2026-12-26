import { AppError } from "../../common/app-error.js";
import { mapDatabaseErrors } from "../../common/database-errors.js";
import { hashPassword } from "../../common/password.js";
import { prisma } from "../../common/prisma.js";
import { toUserResponse } from "./users.mapper.js";

const emailTaken = () => new AppError(409, "Email đã tồn tại");

export const createUser = async ({ password, ...profile }) => {
  const data = { ...profile, password: await hashPassword(password) };
  const user = await mapDatabaseErrors(prisma.nguoiDung.create({ data }), { P2002: emailTaken() });
  return toUserResponse(user);
};
