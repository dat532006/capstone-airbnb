import { env } from "../env.js";
import * as cloudinaryStorage from "./cloudinary.js";
import * as localStorage from "./local.js";

const storage = env.IMAGE_STORAGE === "cloudinary" ? cloudinaryStorage : localStorage;

// Dùng sau khi đã ghi database: xoá ảnh lỗi thì chỉ ghi log, không làm hỏng request.
export const discardImage = async (url) => {
  if (!url) return;
  try {
    await storage.removeImage(url);
  } catch (err) {
    console.error(`Không xoá được ảnh ${url}: ${err.message}`);
  }
};

// Ảnh cũ chỉ bị xoá sau khi database đã trỏ sang ảnh mới, nên ảnh đang dùng không bao giờ mất.
// saveUrl nhận địa chỉ ảnh mới và ghi vào database.
export const replaceImage = async ({ kind, image, currentUrl, saveUrl }) => {
  const url = await storage.saveImage(kind, image);
  try {
    const result = await saveUrl(url);
    await discardImage(currentUrl);
    return result;
  } catch (err) {
    await discardImage(url);
    throw err;
  }
};
