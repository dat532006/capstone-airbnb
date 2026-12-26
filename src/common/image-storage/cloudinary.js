import { v2 as cloudinary } from "cloudinary";
import { invalidField } from "../app-error.js";
import { env } from "../env.js";

// https://res.cloudinary.com/<tài khoản>/image/upload/v<phiên bản>/<public id>.<đuôi>
const PUBLIC_ID = /^https?:\/\/.+\/image\/upload\/(?:v\d+\/)?(.+)\.\w+$/;

// Không đặt tên ảnh, để Cloudinary tự sinh tên ngẫu nhiên và ảnh mới không ghi đè ảnh cũ.
const upload = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) =>
      err ? reject(err) : resolve(result),
    );
    stream.end(buffer);
  });

export const saveImage = async (kind, { buffer }) => {
  try {
    const result = await upload(buffer, { folder: `${env.CLOUDINARY_FOLDER}/${kind}` });
    return result.secure_url;
  } catch (err) {
    if (err.http_code === 400) throw invalidField("formFile", "File ảnh bị hỏng");
    throw new Error(`Cloudinary: ${err.message}`, { cause: err });
  }
};

export const removeImage = async (url) => {
  const publicId = url.match(PUBLIC_ID)?.[1];
  if (publicId) await cloudinary.uploader.destroy(publicId, { invalidate: true });
};
