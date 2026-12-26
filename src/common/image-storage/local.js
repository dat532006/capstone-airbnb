import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../env.js";

const URL_PREFIX = "/images/";

export const saveImage = async (kind, { buffer, extension }) => {
  const fileName = `${kind}-${randomUUID()}${extension}`;
  await mkdir(env.UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(env.UPLOAD_DIR, fileName), buffer);
  return URL_PREFIX + fileName;
};

export const removeImage = async (url) => {
  if (!url.startsWith(URL_PREFIX)) return;
  await unlink(path.join(env.UPLOAD_DIR, path.basename(url)));
};
