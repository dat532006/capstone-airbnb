import { existsSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { env } from "../../src/common/env.js";

const padding = Buffer.alloc(32);
export const PNG = Buffer.concat([Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), padding]);
export const JPG = Buffer.concat([Buffer.from("\xff\xd8\xff\xe0", "latin1"), padding]);
export const WEBP = Buffer.concat([Buffer.from("RIFF\0\0\0\0WEBP", "latin1"), padding]);

export const createImageForm = (buffer = PNG, field = "formFile") => {
  const form = new FormData();
  form.append(field, new Blob([buffer], { type: "image/jpeg" }), "anh.jpg");
  return form;
};

export const resetUploads = () => {
  if (path.basename(env.UPLOAD_DIR) !== ".uploads") {
    throw new Error(`Không xoá file trong thư mục ${env.UPLOAD_DIR}`);
  }
  rmSync(env.UPLOAD_DIR, { recursive: true, force: true });
};

export const listUploads = () => (existsSync(env.UPLOAD_DIR) ? readdirSync(env.UPLOAD_DIR) : []);
