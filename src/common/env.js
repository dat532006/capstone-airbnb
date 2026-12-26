import path from "node:path";
import { z } from "zod";

const ROOT_DIR = path.resolve(import.meta.dirname, "../..");

const envSchema = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "phải bắt đầu bằng postgresql://"),
    JWT_SECRET: z.string().min(32, "phải có ít nhất 32 ký tự"),
    // jsonwebtoken hiểu chuỗi chỉ có số là mili giây, nên bắt buộc ghi đơn vị.
    JWT_EXPIRES_IN: z
      .string()
      .regex(/^[1-9]\d*[smhd]$/, "phải có đơn vị, ví dụ 1d hoặc 12h")
      .default("1d"),
    IMAGE_STORAGE: z.enum(["local", "cloudinary"], "phải là local hoặc cloudinary").default("local"),
    UPLOAD_DIR: z.string().min(1).default("public/images"),
    CLOUDINARY_URL: z.string().optional(),
    CLOUDINARY_FOLDER: z.string().min(1).default("dev"),
  })
  .refine(
    (values) =>
      values.IMAGE_STORAGE === "local" || values.CLOUDINARY_URL?.startsWith("cloudinary://"),
    {
      path: ["CLOUDINARY_URL"],
      message: "phải bắt đầu bằng cloudinary:// khi IMAGE_STORAGE là cloudinary",
    },
  );

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Biến môi trường chưa đúng. Hãy so lại file .env với .env.example:");
  for (const { path: [name], message } of result.error.issues) {
    console.error(`- ${name}: ${process.env[name] ? message : "chưa có giá trị"}`);
  }
  process.exit(1);
}

export const env = {
  ...result.data,
  UPLOAD_DIR: path.resolve(ROOT_DIR, result.data.UPLOAD_DIR),
};
