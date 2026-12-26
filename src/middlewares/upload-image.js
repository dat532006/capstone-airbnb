import multer from "multer";
import { AppError, invalidField } from "../common/app-error.js";

const FIELD = "formFile";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const receive = multer({
  storage: multer.memoryStorage(),
  // Client chỉ cần gửi file. Giới hạn các trường khác để không ai làm đầy bộ nhớ.
  limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 10, fieldSize: 1024 },
}).single(FIELD);

const toUploadError = ({ code }) => {
  if (code === "LIMIT_FILE_SIZE") return new AppError(413, "Ảnh tối đa 5MB");
  if (code === "LIMIT_UNEXPECTED_FILE" || code === "LIMIT_FILE_COUNT") {
    return invalidField(FIELD, `Chỉ gửi một file, trong trường ${FIELD}`);
  }
  return new AppError(400, "Dữ liệu gửi lên không đúng định dạng");
};

// Xác định loại ảnh bằng các byte đầu của file, vì mimetype và tên file do client tự khai.
const detectExtension = (buffer) => {
  const header = buffer.subarray(0, 12).toString("latin1");
  if (header.startsWith("\xff\xd8\xff")) return ".jpg";
  if (header.startsWith("\x89PNG\r\n\x1a\n")) return ".png";
  if (header.startsWith("RIFF") && header.endsWith("WEBP")) return ".webp";
  return null;
};

// Chỉ giữ file trong bộ nhớ. Service kiểm tra dữ liệu và quyền xong mới lưu ảnh.
// Phải đặt sau requireAuth, để người chưa đăng nhập không gửi được file lên server.
export const uploadImage = async (req, res, next) => {
  await new Promise((resolve, reject) => {
    receive(req, res, (err) => (err ? reject(toUploadError(err)) : resolve()));
  });
  if (!req.file) throw invalidField(FIELD, "File ảnh là bắt buộc");

  const extension = detectExtension(req.file.buffer);
  if (!extension) throw invalidField(FIELD, "Chỉ nhận ảnh JPG, PNG hoặc WEBP");

  res.locals.image = { buffer: req.file.buffer, extension };
  next();
};
