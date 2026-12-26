import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { app } from "../src/app.js";
import { addDays, getToday } from "../src/common/dates.js";
import { prisma } from "../src/common/prisma.js";
import { signToken } from "../src/common/token.js";
import {
  createBookingRow,
  createLocationRow,
  createRoomRow,
  createUserRow,
  resetDatabase,
} from "./helpers/database.js";
import { createClient, startServer } from "./helpers/server.js";

const UNKNOWN_ID = 2147483647;
const REVIEW = { noiDung: "Phòng sạch", saoBinhLuan: 5 };
let server;
let request;
let admin;
let host;
let guest;
let stranger;
let room;

before(async () => {
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

beforeEach(async () => {
  await resetDatabase();
  admin = await createUserRow("admin@example.com", { role: "ADMIN" });
  host = await createUserRow("chu@example.com");
  guest = await createUserRow("khach@example.com", { name: "Trần Khách" });
  stranger = await createUserRow("la@example.com");
  room = await createRoomRow(host.id, (await createLocationRow()).id);
});

after(async () => {
  await server.stop();
  await prisma.$disconnect();
});

const send = (actor, method, path, body) =>
  request(method, `/api/binh-luan${path}`, { body, token: actor && signToken(actor.id) });
const comment = (actor, data) => send(actor, "POST", "", { maPhong: room.id, ...REVIEW, ...data });

const day = (offset) => addDays(getToday(), offset);
const stay = (actor, from, to) =>
  createBookingRow(room.id, actor.id, { ngayDen: day(from), ngayDi: day(to) });

test("người đã ở bình luận được, người viết và ngày do server đặt", async () => {
  await stay(guest, -3, -1);
  const extra = { id: 999, maNguoiBinhLuan: admin.id, ngayBinhLuan: "2000-01-01" };
  const { status, body } = await comment(guest, { noiDung: "  Phòng sạch ", ...extra });
  const { id, ngayBinhLuan, ...rest } = body.content;
  assert.equal(status, 201);
  assert.notEqual(id, 999);
  assert.ok(Math.abs(Date.now() - new Date(ngayBinhLuan)) < 60_000);
  assert.deepEqual(rest, {
    ...REVIEW,
    maPhong: room.id,
    nguoiBinhLuan: { id: guest.id, name: "Trần Khách", avatar: null },
  });
});

test("người rời phòng đúng hôm nay được bình luận, người còn đang ở thì chưa", async () => {
  await stay(guest, -2, 0);
  await stay(stranger, 0, 1);
  assert.equal((await comment(guest)).status, 201);
  assert.equal((await comment(stranger)).status, 403);
});

test("chưa ở, là chủ phòng hoặc chưa đăng nhập thì không bình luận được", async () => {
  await stay(host, -3, -1);
  await stay(guest, 5, 8);
  assert.equal((await comment(null)).status, 401);
  for (const actor of [host, guest, stranger, admin]) {
    assert.equal((await comment(actor)).status, 403, actor.email);
  }
  assert.equal((await comment(guest, { maPhong: UNKNOWN_ID })).status, 404);
  assert.equal(await prisma.binhLuan.count(), 0);
});

test("ở phòng khác của cùng chủ không được bình luận phòng này", async () => {
  const other = await createRoomRow(host.id, room.maViTri);
  await createBookingRow(other.id, guest.id, { ngayDen: day(-3), ngayDi: day(-1) });
  assert.equal((await comment(guest)).status, 403);
});

test("bình luận lần hai trả 409, kể cả khi hai request gửi cùng lúc", async () => {
  await stay(guest, -3, -1);
  const results = await Promise.all([comment(guest), comment(guest)]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [201, 409]);
  assert.equal((await comment(guest)).status, 409);
});

test("nội dung và số sao không hợp lệ trả 400", async () => {
  await stay(guest, -3, -1);
  const cases = [
    ["noiDung", "   "],
    ["noiDung", "a".repeat(1001)],
    ["saoBinhLuan", 0],
    ["saoBinhLuan", 6],
    ["saoBinhLuan", 4.5],
    ["maPhong", undefined],
  ];
  for (const [field, value] of cases) {
    const { status, body } = await comment(guest, { [field]: value });
    assert.equal(status, 400, `${field}: ${value}`);
    assert.deepEqual(body.errors.map((error) => error.field), [field]);
  }
});

test("chỉ người viết sửa được, không chuyển sang phòng khác", async () => {
  await stay(guest, -3, -1);
  const { id, ngayBinhLuan } = (await comment(guest)).body.content;
  const other = await createRoomRow(host.id, room.maViTri);
  const change = { noiDung: "Đổi ý", saoBinhLuan: 2, maPhong: other.id };

  for (const actor of [admin, host, stranger]) {
    assert.equal((await send(actor, "PUT", `/${id}`, change)).status, 403);
  }
  const { status, body } = await send(guest, "PUT", `/${id}`, change);
  assert.equal(status, 200);
  assert.deepEqual(
    [body.content.noiDung, body.content.saoBinhLuan, body.content.maPhong],
    ["Đổi ý", 2, room.id],
  );
  assert.equal(body.content.ngayBinhLuan, ngayBinhLuan);
  assert.equal((await send(guest, "PUT", `/${UNKNOWN_ID}`, change)).status, 404);
});

test("người viết và admin xoá được, chủ phòng và người lạ thì không", async () => {
  await stay(guest, -3, -1);
  for (const actor of [guest, admin]) {
    const { id } = (await comment(guest)).body.content;
    assert.equal((await send(host, "DELETE", `/${id}`)).status, 403);
    assert.equal((await send(stranger, "DELETE", `/${id}`)).status, 403);
    const { status, body } = await send(actor, "DELETE", `/${id}`);
    assert.deepEqual([status, body.content], [200, { id }]);
    assert.equal((await send(actor, "DELETE", `/${id}`)).status, 404);
  }
});

test("ai cũng xem được bình luận, không lộ email", async () => {
  await stay(guest, -3, -1);
  await comment(guest);
  const other = await createRoomRow(host.id, room.maViTri);
  const byRoom = (id) => send(null, "GET", `/lay-binh-luan-theo-phong/${id}`);

  assert.equal((await send(null, "GET", "")).body.content.length, 1);
  const { body } = await byRoom(room.id);
  assert.equal(body.content[0].noiDung, REVIEW.noiDung);
  assert.doesNotMatch(JSON.stringify(body), /example\.com/);
  assert.deepEqual((await byRoom(other.id)).body.content, []);
  assert.equal((await byRoom(UNKNOWN_ID)).status, 404);
});
