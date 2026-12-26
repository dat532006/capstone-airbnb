import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { app } from "../src/app.js";
import { prisma } from "../src/common/prisma.js";
import { verifyToken } from "../src/common/token.js";
import { resetDatabase } from "./helpers/database.js";
import { createClient, startServer } from "./helpers/server.js";

const ACCOUNT = { name: "Nguyễn An", email: "an@example.com", password: "matkhau123" };
let server;
let request;

before(async () => {
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

beforeEach(resetDatabase);

after(async () => {
  await server.stop();
  await prisma.$disconnect();
});

const signup = (data) => request("POST", "/api/auth/signup", { body: { ...ACCOUNT, ...data } });
const signin = (email, password) =>
  request("POST", "/api/auth/signin", { body: { email, password } });

test("đăng ký trả hồ sơ đầy đủ và không trả mật khẩu", async () => {
  const { status, body } = await signup({
    name: "  Nguyễn An ",
    phone: "0901234567",
    birthday: "2000-05-20",
    gender: true,
  });
  const { id, ...profile } = body.content;
  assert.equal(status, 201);
  assert.ok(Number.isInteger(id));
  assert.deepEqual(profile, {
    name: "Nguyễn An",
    email: "an@example.com",
    phone: "0901234567",
    birthday: "2000-05-20",
    gender: true,
    role: "USER",
    avatar: null,
  });
  const { password } = await prisma.nguoiDung.findUnique({ where: { id } });
  assert.match(password, /^\$2[aby]\$10\$/);
});

test("đăng ký bỏ qua id và role do client gửi", async () => {
  const { body } = await signup({ id: 999, role: "ADMIN" });
  assert.equal(body.content.role, "USER");
  assert.notEqual(body.content.id, 999);
});

test("trường không bắt buộc gửi rỗng hoặc toàn khoảng trắng thì lưu null", async () => {
  for (const [index, blank] of ["", "   "].entries()) {
    const email = `rong${index}@example.com`;
    const { status, body } = await signup({ email, phone: blank, birthday: blank, gender: null });
    const { phone, birthday, gender } = body.content;
    assert.equal(status, 201);
    assert.deepEqual([phone, birthday, gender], [null, null, null]);
  }
});

test("khoảng trắng hai đầu của số điện thoại và ngày sinh được bỏ", async () => {
  const { body } = await signup({ phone: " 0901234567 ", birthday: " 2000-05-20 " });
  assert.deepEqual([body.content.phone, body.content.birthday], ["0901234567", "2000-05-20"]);
});

test("email trùng khác hoa thường và khoảng trắng trả 409", async () => {
  await signup();
  const { status, body } = await signup({ email: " AN@Example.com " });
  assert.deepEqual([status, body.message], [409, "Email đã tồn tại"]);
});

test("hai người đăng ký cùng email cùng lúc thì chỉ một người thành công", async () => {
  const results = await Promise.all([signup(), signup()]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [201, 409]);
});

test("dữ liệu đăng ký không hợp lệ trả 400 đúng trường", async () => {
  const cases = [
    ["name", "   "],
    ["name", "a\u0000b"],
    ["email", "khong-phai-email"],
    ["password", "12345"],
    ["password", "ă".repeat(37)],
    ["phone", "12345"],
    ["phone", 901234567],
    ["birthday", "2000-02-30"],
    ["birthday", "2999-01-01"],
    ["birthday", "0000-01-01"],
    ["gender", "nam"],
  ];
  for (const [field, value] of cases) {
    const { status, body } = await signup({ [field]: value });
    assert.equal(status, 400, `${field}: ${value}`);
    assert.deepEqual(body.errors.map((error) => error.field), [field]);
  }
  assert.equal((await request("POST", "/api/auth/signup")).status, 400);
  assert.equal(await prisma.nguoiDung.count(), 0);
});

test("đăng nhập trả người dùng và token dùng được", async () => {
  const { body: created } = await signup();
  const { status, body } = await signin("  AN@example.com ", ACCOUNT.password);
  assert.equal(status, 200);
  assert.deepEqual(body.content.user, created.content);
  assert.equal(verifyToken(body.content.token), created.content.id);
});

test("sai email và sai mật khẩu trả cùng một phản hồi", async () => {
  await signup();
  const wrongPassword = await signin(ACCOUNT.email, "sai-mat-khau");
  const wrongEmail = await signin("khong-co@example.com", ACCOUNT.password);
  for (const { status, body } of [wrongPassword, wrongEmail]) {
    assert.deepEqual([status, body.message], [401, "Email hoặc mật khẩu không đúng"]);
  }
});

test("mật khẩu dài hơn 72 byte không khớp nhầm", async () => {
  const password = "a".repeat(72);
  await signup({ password });
  assert.equal((await signin(ACCOUNT.email, password)).status, 200);
  assert.equal((await signin(ACCOUNT.email, `${password}b`)).status, 401);
});

test("đăng nhập thiếu dữ liệu trả 400", async () => {
  assert.equal((await signin(ACCOUNT.email, "")).status, 400);
  assert.equal((await signin(undefined, "x")).status, 400);
});
