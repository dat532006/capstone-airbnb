import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { after, before, test } from "node:test";
import { app } from "../src/app.js";
import { env } from "../src/common/env.js";
import { createClient, startServer } from "./helpers/server.js";

const imagePath = path.join(env.UPLOAD_DIR, "app-test.png");
let server;
let request;

before(async () => {
  mkdirSync(env.UPLOAD_DIR, { recursive: true });
  writeFileSync(imagePath, "png");
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

after(async () => {
  await server.stop();
  rmSync(imagePath, { force: true });
});

const assertError = ({ status, body }, statusCode, message) => {
  const { dateTime, ...rest } = body;
  assert.equal(status, statusCode);
  assert.deepEqual(rest, { statusCode, message, content: null });
  assert.equal(new Date(dateTime).toISOString(), dateTime);
};

test("đường dẫn lạ trả 404 đúng dạng của contract", async () => {
  assertError(await request("GET", "/api/khong-co"), 404, "Không tìm thấy đường dẫn");
});

test("JSON hỏng trả 400", async () => {
  const res = await request("POST", "/api/khong-co", { body: "{hong" });
  assertError(res, 400, "Dữ liệu gửi lên không đúng định dạng");
});

test("JSON quá 100KB trả 413", async () => {
  const res = await request("POST", "/api/khong-co", { body: { a: "x".repeat(200_000) } });
  assertError(res, 413, "Dữ liệu gửi lên quá lớn");
});

test("trang web ở origin khác gửi được header token", async () => {
  const res = await fetch(`${server.baseUrl}/api/khong-co`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:5173",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "token,content-type",
    },
  });
  assert.equal(res.status, 204);
  assert.match(res.headers.get("access-control-allow-headers"), /token/);
});

test("ảnh xem được không cần token và cho phép origin khác", async () => {
  const res = await fetch(`${server.baseUrl}/images/app-test.png`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cross-origin-resource-policy"), "cross-origin");
});
