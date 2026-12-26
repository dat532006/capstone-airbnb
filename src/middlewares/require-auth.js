import { AppError } from "../common/app-error.js";
import { forbidden, isAdmin } from "../common/permissions.js";
import { prisma } from "../common/prisma.js";
import { verifyToken } from "../common/token.js";

// Đặt trước mọi middleware khác của route, nhất là middleware nhận file.
// Người dùng được đọc lại từ database, nên đổi quyền hay xoá tài khoản có hiệu lực ngay.
export const requireAuth = async (req, res, next) => {
  const token = req.get("token");
  if (!token) throw new AppError(401, "Bạn cần đăng nhập");

  const id = verifyToken(token);
  const user =
    id && (await prisma.nguoiDung.findUnique({ where: { id }, omit: { password: true } }));
  if (!user) throw new AppError(401, "Token không hợp lệ hoặc đã hết hạn");

  res.locals.user = user;
  next();
};

// Đặt sau requireAuth.
export const requireAdmin = (req, res, next) => {
  if (!isAdmin(res.locals.user)) throw forbidden();
  next();
};
