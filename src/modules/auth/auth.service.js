import { AppError } from "../../common/app-error.js";
import { isPasswordCorrect } from "../../common/password.js";
import { prisma } from "../../common/prisma.js";
import { signToken } from "../../common/token.js";
import { toUserResponse } from "../users/users.mapper.js";

export const signin = async ({ email, password }) => {
  const user = await prisma.nguoiDung.findUnique({ where: { email } });
  if (!(await isPasswordCorrect(password, user?.password))) {
    throw new AppError(401, "Email hoặc mật khẩu không đúng");
  }
  return { user: toUserResponse(user), token: signToken(user.id) };
};
