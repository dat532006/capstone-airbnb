import { z } from "zod";
import { getToday } from "../../common/dates.js";
import { isAdmin } from "../../common/permissions.js";
import { emailField, newPasswordField, requiredText } from "../../common/validators.js";
import { validate } from "../../middlewares/validate.js";

// Không gửi, gửi null hoặc gửi chuỗi rỗng đều thành null.
const optional = (field) =>
  z.preprocess((value) => (value === undefined || value === "" ? null : value), field.nullable());

const birthdayField = z.iso
  .date("Ngày sinh phải là ngày có thật, dạng YYYY-MM-DD")
  .transform((text) => new Date(text))
  .refine(
    (date) => date >= new Date("1900-01-01") && date <= getToday(),
    "Ngày sinh phải từ năm 1900 tới hôm nay",
  );

export const profileSchema = z.object({
  name: requiredText("Họ tên", 255),
  email: emailField,
  phone: optional(
    z.string("Số điện thoại phải là chuỗi").trim().regex(/^\+?\d{9,15}$/, "Số điện thoại phải có 9 đến 15 chữ số"),
  ),
  birthday: optional(birthdayField),
  gender: optional(z.boolean("Giới tính phải là true hoặc false")),
});

export const signupSchema = profileSchema.extend({ password: newPasswordField });

const roleField = z.enum(["USER", "ADMIN"], "Vai trò phải là USER hoặc ADMIN");

export const createUserSchema = signupSchema.extend({ role: roleField.default("USER") });

export const nameParamsSchema = z.object({ tenNguoiDung: requiredText("Tên người dùng", 255) });

const adminProfileSchema = profileSchema.extend({ role: roleField.optional() });

// role do USER gửi bị bỏ qua, nên cũng không được báo lỗi khi giá trị sai.
export const validateProfile = (req, res, next) =>
  validate({ body: isAdmin(res.locals.user) ? adminProfileSchema : profileSchema })(req, res, next);
