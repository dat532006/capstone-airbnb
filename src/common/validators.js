import { truncates } from "bcryptjs";
import { z } from "zod";

// Giới hạn của kiểu INTEGER trong PostgreSQL.
export const MAX_INT = 2147483647;

const stringField = (label) =>
  z
    .string({
      error: ({ input }) =>
        input === undefined ? `${label} là bắt buộc` : `${label} phải là chuỗi`,
    })
    // PostgreSQL không lưu được ký tự NUL.
    .refine((value) => !value.includes("\0"), `${label} chứa ký tự không hợp lệ`);

export const requiredText = (label, max) =>
  stringField(label)
    .trim()
    .min(1, `${label} không được để trống`)
    .max(max, `${label} tối đa ${max} ký tự`);

const trimText = (value) => (typeof value === "string" ? value.trim() : value);

// Không gửi, gửi null hoặc gửi chuỗi rỗng đều thành null.
export const optionalField = (field) =>
  z.preprocess((value) => {
    const trimmed = trimText(value);
    return trimmed === undefined || trimmed === "" ? null : trimmed;
  }, field.nullable());

export const optionalText = (label, max) =>
  optionalField(stringField(label).max(max, `${label} tối đa ${max} ký tự`));

export const emailField = stringField("Email")
  .trim()
  .toLowerCase()
  .max(255, "Email tối đa 255 ký tự")
  .pipe(z.email("Email không đúng định dạng"));

export const passwordField = stringField("Mật khẩu").min(1, "Mật khẩu không được để trống");

// bcrypt chỉ đọc 72 byte đầu, nên phải chặn mật khẩu dài hơn.
export const newPasswordField = stringField("Mật khẩu")
  .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
  .refine((value) => !truncates(value), "Mật khẩu tối đa 72 byte");

export const integerField = (label, min, max) => {
  const message = `${label} phải là số nguyên từ ${min} đến ${max}`;
  return z
    .int({ error: ({ input }) => (input === undefined ? `${label} là bắt buộc` : message) })
    .min(min, message)
    .max(max, message);
};

export const bodyIdField = (label) => integerField(label, 1, MAX_INT);

export const booleanField = (label) => z.boolean(`${label} phải là true hoặc false`).default(false);

// Số trong URL luôn là chuỗi. Kiểm tra bằng regex trước để loại "1e3", "0x10", "1.5".
const integerText = (label, max) => {
  const message = `${label} phải là số nguyên từ 1 đến ${max}`;
  return z
    .string(message)
    .regex(/^\d+$/, { error: message, abort: true })
    .transform(Number)
    .pipe(z.number().min(1, message).max(max, message));
};

export const idText = (label) => integerText(label, MAX_INT);

// Dùng cho id trong đường dẫn lẫn trong query.
export const idSchema = z.object({ id: idText("Id") });

export const paginationSchema = z.object({
  pageIndex: integerText("pageIndex", MAX_INT).default(1),
  pageSize: integerText("pageSize", 50).default(10),
});

export const searchPageSchema = paginationSchema.extend({
  keyword: optionalText("Từ khoá", 255).transform((keyword) => keyword ?? ""),
});

// Kiểm tra trên chuỗi gốc, vì JavaScript âm thầm đổi "2027-02-30" thành ngày 2 tháng 3.
// Lấy đúng phần ngày client đã ghi, không đổi múi giờ.
export const dayField = (label) =>
  z.preprocess(
    trimText,
    z
      .union([z.iso.date(), z.iso.datetime({ offset: true, local: true })], {
        error: ({ input }) =>
          input === undefined ? `${label} là bắt buộc` : `${label} phải là ngày có thật, dạng YYYY-MM-DD`,
      })
      .transform((text) => new Date(text.slice(0, 10))),
  );
