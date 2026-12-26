// Dùng một server giả thay cho Cloudinary, nên chạy được mà không cần tài khoản.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, beforeEach, test } from "node:test";
import { PNG } from "./helpers/images.js";

const UPLOADED_URL = "https://res.cloudinary.com/demo/image/upload/v17/dev/phong/abc123.png";
const calls = [];
let reply;
let fakeServer;
let storage;

before(async () => {
  fakeServer = createServer(async (req, res) => {
    const body = Buffer.concat(await req.toArray()).toString("latin1");
    calls.push({ url: req.url, body });
    res.writeHead(reply.status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(reply.body));
  });
  await new Promise((resolve) => {
    fakeServer.listen(0, "127.0.0.1", resolve);
  });
  const prefix = `http://127.0.0.1:${fakeServer.address().port}`;
  // Thư viện đọc biến này lúc được import, nên phải đặt trước.
  process.env.CLOUDINARY_URL = `cloudinary://key:secret@demo?upload_prefix=${prefix}`;
  storage = await import("../src/common/image-storage/cloudinary.js");
});

beforeEach(() => {
  calls.length = 0;
});

after(() => fakeServer.close());

const image = { buffer: PNG, extension: ".png" };

test("tải ảnh vào thư mục của môi trường và trả địa chỉ https", async () => {
  reply = { status: 200, body: { "secure_url": UPLOADED_URL } };
  assert.equal(await storage.saveImage("phong", image), UPLOADED_URL);
  assert.equal(calls[0].url, "/v1_1/demo/image/upload");
  assert.match(calls[0].body, /name="folder"\s+dev\/phong/);
  assert.ok(calls[0].body.includes(PNG.toString("latin1")));
});

test("ảnh hỏng trả 400, lỗi khác không bị coi là lỗi của người dùng", async () => {
  reply = { status: 400, body: { error: { message: "Invalid image file" } } };
  await assert.rejects(storage.saveImage("phong", image), { statusCode: 400 });
  reply = { status: 401, body: { error: { message: "Invalid Signature" } } };
  await assert.rejects(storage.saveImage("phong", image), /Cloudinary: Invalid Signature/);
});

test("xoá đúng ảnh theo địa chỉ, bỏ qua ảnh lưu trên máy", async () => {
  reply = { status: 200, body: { result: "ok" } };
  await storage.removeImage(UPLOADED_URL);
  assert.equal(calls[0].url, "/v1_1/demo/image/destroy");
  assert.match(calls[0].body, /dev(\/|%2F)phong(\/|%2F)abc123(?!\.png)/);
  await storage.removeImage("/images/phong-1.png");
  assert.equal(calls.length, 1);
});
