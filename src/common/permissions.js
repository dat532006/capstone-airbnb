import { AppError } from "./app-error.js";

export const forbidden = () => new AppError(403, "Bạn không có quyền thực hiện thao tác này");

export const invalidToken = () => new AppError(401, "Token không hợp lệ hoặc đã hết hạn");

export const isAdmin = (user) => user.role === "ADMIN";

// Một dữ liệu có thể có nhiều chủ, ví dụ đơn đặt thuộc về cả người đặt lẫn chủ phòng.
export const assertOwnerOrAdmin = (user, ...ownerIds) => {
  if (!ownerIds.includes(user.id) && !isAdmin(user)) throw forbidden();
};
