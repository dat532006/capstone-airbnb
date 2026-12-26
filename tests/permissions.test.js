import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import express from "express";
import jwt from "jsonwebtoken";
import { env } from "../src/common/env.js";
import { assertOwnerOrAdmin } from "../src/common/permissions.js";
import { prisma } from "../src/common/prisma.js";
import { signToken } from "../src/common/token.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
import { requireAdmin, requireAuth } from "../src/middlewares/require-auth.js";
import { createUserRow, resetDatabase } from "./helpers/database.js";
import { createClient, startServer } from "./helpers/server.js";

let server;
let request;
let user;
let admin;

before(async () => {
  const app = express();
  app.get("/dang-nhap", requireAuth, (req, res) => res.json(res.locals.user));
  app.get("/admin", requireAuth, requireAdmin, (req, res) => res.json({}));
  app.use(errorHandler);
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

beforeEach(async () => {
  await resetDatabase();
  user = await createUserRow("khach@example.com");
  admin = await createUserRow("admin@example.com", { role: "ADMIN" });
});

after(async () => {
  await server.stop();
  await prisma.$disconnect();
});

const getStatus = async (path, token) => (await request("GET", path, { token })).status;

test("token hợp lệ cho biết người dùng, không kèm mật khẩu", async () => {
  const { status, body } = await request("GET", "/dang-nhap", { token: signToken(user.id) });
  assert.equal(status, 200);
  assert.equal(body.id, user.id);
  assert.ok(!("password" in body));
});

test("token thiếu, sai hoặc hết hạn trả 401", async () => {
  const { id } = user;
  const sign = (payload, options, secret = env.JWT_SECRET) => jwt.sign(payload, secret, options);
  const tokens = {
    thieu: undefined,
    rac: "abc.def.ghi",
    "hết hạn": sign({ id }, { expiresIn: -1 }),
    "sai khoá": sign({ id }, {}, "mot-khoa-khac-cung-du-dai-32-ky-tu"),
    "sai thuật toán": sign({ id }, { algorithm: "HS512" }),
    "không ký": sign({ id }, { algorithm: "none" }, ""),
    "id lạ": sign({ id: "1 OR 1=1" }),
  };
  for (const [name, token] of Object.entries(tokens)) {
    assert.equal(await getStatus("/dang-nhap", token), 401, name);
  }
});

test("token của người đã bị xoá trả 401", async () => {
  const token = signToken(user.id);
  await prisma.nguoiDung.delete({ where: { id: user.id } });
  assert.equal(await getStatus("/dang-nhap", token), 401);
});

test("chỉ admin vào được API quản trị", async () => {
  assert.equal(await getStatus("/admin"), 401);
  assert.equal(await getStatus("/admin", signToken(user.id)), 403);
  assert.equal(await getStatus("/admin", signToken(admin.id)), 200);
});

test("admin vừa bị hạ quyền nhận 403 dù token cũ còn hạn", async () => {
  const token = signToken(admin.id);
  await prisma.nguoiDung.update({ where: { id: admin.id }, data: { role: "USER" } });
  assert.equal(await getStatus("/admin", token), 403);
});

test("chủ dữ liệu và admin được phép, người khác thì không", () => {
  assert.doesNotThrow(() => assertOwnerOrAdmin(user, user.id));
  assert.doesNotThrow(() => assertOwnerOrAdmin(admin, user.id));
  assert.throws(() => assertOwnerOrAdmin(user, admin.id), { statusCode: 403 });
});
