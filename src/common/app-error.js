// Lỗi có chủ đích của ứng dụng: message được trả nguyên văn cho client.
export class AppError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export const invalidField = (field, message) =>
  new AppError(400, "Dữ liệu không hợp lệ", [{ field, message }]);
