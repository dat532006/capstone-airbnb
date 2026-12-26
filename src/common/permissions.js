import { AppError } from "./app-error.js";

export const forbidden = () => new AppError(403, "Bạn không có quyền thực hiện thao tác này");

export const isAdmin = (user) => user.role === "ADMIN";

export const assertOwnerOrAdmin = (user, ownerId) => {
  if (user.id !== ownerId && !isAdmin(user)) throw forbidden();
};
