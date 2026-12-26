import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { app } from "../src/app.js";
import { addDays, getToday } from "../src/common/dates.js";
import { prisma } from "../src/common/prisma.js";
import { signToken } from "../src/common/token.js";
import { lockRooms } from "../src/modules/dat-phong/lock-rooms.js";
import {
  createBookingRow,
  createLocationRow,
  createRoomRow,
  createUserRow,
  resetDatabase,
} from "./helpers/database.js";
import { createClient, startServer } from "./helpers/server.js";

const UNKNOWN_ID = 2147483647;
let server;
let request;
let admin;
let host;
let guest;
let stranger;
let room;
let otherRoom;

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
  const location = await createLocationRow();
  room = await createRoomRow(host.id, location.id, { khach: 4, giaTien: 500000 });
  otherRoom = await createRoomRow(host.id, location.id, { khach: 2, giaTien: 900000 });
});

after(async () => {
  await server.stop();
  await prisma.$disconnect();
});

const send = (actor, method, path, body) =>
  request(method, `/api/dat-phong${path}`, { body, token: actor && signToken(actor.id) });

const day = (offset) => addDays(getToday(), offset);
const dayText = (offset) => day(offset).toISOString().slice(0, 10);

const buildBooking = (from, to, data = {}) => ({
  maPhong: room.id,
  ngayDen: dayText(from),
  ngayDi: dayText(to),
  soLuongKhach: 2,
  ...data,
});

const book = (actor, from, to, data) => send(actor, "POST", "", buildBooking(from, to, data));
const createRow = (from, to, maNguoiDung = guest.id) =>
  createBookingRow(room.id, maNguoiDung, { ngayDen: day(from), ngayDi: day(to) });
const countByStatus = (results) => results.map(({ status }) => status).sort();

test("đặt phòng lấy người đặt từ token và giá từ phòng", async () => {
  assert.equal((await book(null, 5, 8)).status, 401);
  const extra = { id: 999, maNguoiDung: admin.id, giaTien: 1 };
  const { status, body } = await book(guest, 5, 8, extra);
  const { id, ...booking } = body.content;
  assert.equal(status, 201);
  assert.notEqual(id, 999);
  assert.deepEqual(booking, {
    maPhong: room.id,
    maNguoiDung: guest.id,
    ngayDen: day(5).toISOString(),
    ngayDi: day(8).toISOString(),
    soLuongKhach: 2,
    giaTien: 500000,
    phong: { id: room.id, tenPhong: "Nhà gỗ", hinhAnh: null, khach: 4 },
    nguoiDung: { id: guest.id, name: "Trần Khách", avatar: null },
  });
});

test("quy tắc ngày và số khách, tính cả hai đầu giới hạn", async () => {
  const accepted = [
    [0, 1],
    [1, 31],
    [365, 366],
  ];
  for (const [from, to] of accepted) {
    assert.equal((await book(guest, from, to)).status, 201, `${from} đến ${to}`);
  }
  const rejected = [
    [-1, 3, "ngayDen"],
    [366, 367, "ngayDen"],
    [40, 40, "ngayDi"],
    [40, 39, "ngayDi"],
    [40, 71, "ngayDi"],
  ];
  for (const [from, to, field] of rejected) {
    const { status, body } = await book(guest, from, to);
    assert.equal(status, 400, `${from} đến ${to}`);
    assert.deepEqual(body.errors.map((error) => error.field), [field]);
  }
  for (const soLuongKhach of [0, 5, "2"]) {
    const { status, body } = await book(guest, 100, 101, { soLuongKhach });
    assert.deepEqual([status, body.errors[0].field], [400, "soLuongKhach"]);
  }
  assert.equal((await book(guest, 100, 101, { soLuongKhach: 4 })).status, 201);
  assert.equal((await book(guest, 200, 201, { maPhong: UNKNOWN_ID })).status, 404);
  assert.equal((await book(guest, 200, 201, { ngayDen: "2027-02-30" })).status, 400);
});

test("trùng ngày trả 409, đến đúng ngày khách trước đi thì được", async () => {
  await book(guest, 10, 15);
  const overlap = await book(stranger, 14, 16);
  assert.deepEqual(
    [overlap.status, overlap.body.message],
    [409, "Phòng đã có người đặt trong khoảng ngày này"],
  );
  assert.equal((await book(stranger, 15, 18)).status, 201);
  assert.equal((await book(stranger, 10, 15, { maPhong: otherRoom.id })).status, 201);
});

test("20 người đặt cùng lúc thì 1 người được, còn lại nhận 409", async () => {
  const results = await Promise.all(Array.from({ length: 20 }, () => book(guest, 10, 15)));
  assert.deepEqual(countByStatus(results), [201, ...Array(19).fill(409)]);
});

test("xem đơn: người đặt, chủ phòng và admin được, người khác thì không", async () => {
  const { id } = await createRow(5, 8);
  for (const actor of [guest, host, admin]) {
    const { status, body } = await send(actor, "GET", `/${id}`);
    assert.equal(status, 200);
    assert.ok(!("maNguoiTao" in body.content.phong));
    assert.ok(!("email" in body.content.nguoiDung));
  }
  assert.equal((await send(stranger, "GET", `/${id}`)).status, 403);
  assert.equal((await send(guest, "GET", `/${UNKNOWN_ID}`)).status, 404);
});

test("danh sách đơn: tất cả cho admin, theo người dùng cho chính họ", async () => {
  const mine = await createRow(5, 8);
  const other = await createRow(10, 12, stranger.id);
  const ids = ({ body }) => body.content.map(({ id }) => id);

  assert.deepEqual(ids(await send(admin, "GET", "")), [other.id, mine.id]);
  assert.equal((await send(guest, "GET", "")).status, 403);

  const byUser = (actor, id) => send(actor, "GET", `/lay-theo-nguoi-dung/${id}`);
  assert.deepEqual(ids(await byUser(guest, guest.id)), [mine.id]);
  assert.deepEqual(ids(await byUser(admin, stranger.id)), [other.id]);
  assert.deepEqual(ids(await byUser(admin, UNKNOWN_ID)), []);
  assert.equal((await byUser(host, guest.id)).status, 403);
});

test("sửa đơn giữ giá cũ, đổi phòng thì lấy giá phòng mới", async () => {
  const { id } = await createRow(5, 8);
  await prisma.phong.update({ where: { id: room.id }, data: { giaTien: 2000000 } });
  const update = (actor, data) => send(actor, "PUT", `/${id}`, buildBooking(5, 8, data));

  const sameRoom = await update(guest, { soLuongKhach: 3, ngayDi: dayText(9) });
  assert.deepEqual(
    [sameRoom.status, sameRoom.body.content.giaTien, sameRoom.body.content.soLuongKhach],
    [200, 500000, 3],
  );
  assert.equal((await update(guest, { maPhong: otherRoom.id, soLuongKhach: 3 })).status, 400);
  const newRoom = await update(admin, { maPhong: otherRoom.id });
  assert.deepEqual(
    [newRoom.body.content.giaTien, newRoom.body.content.maNguoiDung],
    [900000, guest.id],
  );
});

test("sửa đơn: sai quyền 403, trùng lịch 409, không tồn tại 404", async () => {
  const { id } = await createRow(5, 8);
  await createRow(8, 10, stranger.id);
  const update = (actor, bookingId, from, to) =>
    send(actor, "PUT", `/${bookingId}`, buildBooking(from, to));

  assert.equal((await update(host, id, 5, 7)).status, 403);
  assert.equal((await update(stranger, id, 5, 7)).status, 403);
  assert.equal((await update(guest, id, 5, 9)).status, 409);
  assert.equal((await update(guest, UNKNOWN_ID, 5, 7)).status, 404);
  assert.deepEqual((await prisma.datPhong.findUnique({ where: { id } })).ngayDi, day(8));
});

test("đơn đã tới ngày đến: không ai sửa được, chỉ admin huỷ được", async () => {
  const { id } = await createRow(0, 3);
  for (const actor of [guest, admin]) {
    assert.equal((await send(actor, "PUT", `/${id}`, buildBooking(5, 8))).status, 409);
  }
  for (const actor of [guest, host]) {
    assert.equal((await send(actor, "DELETE", `/${id}`)).status, 409);
  }
  assert.equal((await send(admin, "DELETE", `/${id}`)).status, 200);
});

test("đơn chưa tới ngày đến: người đặt và chủ phòng huỷ được, người lạ thì không", async () => {
  for (const actor of [guest, host]) {
    const { id } = await createRow(1, 3);
    assert.equal((await send(stranger, "DELETE", `/${id}`)).status, 403);
    const { status, body } = await send(actor, "DELETE", `/${id}`);
    assert.deepEqual([status, body.content], [200, { id }]);
    assert.equal((await send(actor, "DELETE", `/${id}`)).status, 404);
  }
  assert.equal((await book(stranger, 1, 3)).status, 201);
});

test("hai người đổi chéo phòng cùng lúc không gây deadlock hay lỗi 500", async () => {
  const mine = await createRow(5, 8);
  const theirs = await createBookingRow(otherRoom.id, stranger.id, {
    ngayDen: day(5),
    ngayDi: day(8),
  });
  for (let round = 0; round < 10; round += 1) {
    const results = await Promise.all([
      send(guest, "PUT", `/${mine.id}`, buildBooking(5, 8, { maPhong: otherRoom.id })),
      send(stranger, "PUT", `/${theirs.id}`, buildBooking(5, 8)),
    ]);
    assert.deepEqual(countByStatus(results), [409, 409]);
  }
});

// Chỉ khoá phòng mới thì đổi chéo phòng vẫn có thể deadlock, nhưng hiếm nên khó bắt bằng cách gửi dồn.
test("đổi phòng phải chờ khoá của cả phòng cũ lẫn phòng mới", async () => {
  const { id } = await createRow(5, 8);
  let current = room;
  for (const [target, locked] of [
    [otherRoom, room],
    [room, room],
  ]) {
    let isDone = false;
    let pending;
    await prisma.$transaction(async (tx) => {
      await lockRooms(tx, [locked.id]);
      const body = buildBooking(5, 8, { maPhong: target.id });
      pending = send(guest, "PUT", `/${id}`, body).finally(() => {
        isDone = true;
      });
      await delay(300);
      assert.equal(isDone, false, `${current.id} sang ${target.id}`);
    });
    assert.equal((await pending).status, 200);
    current = target;
  }
});

test("tài khoản hoặc phòng bị xoá đúng lúc đang đặt không gây lỗi 500", async () => {
  const adminToken = signToken(admin.id);
  for (let round = 0; round < 5; round += 1) {
    const actor = await createUserRow(`tam${round}@example.com`);
    const target = await createRoomRow(host.id, room.maViTri);
    const [byDeletedUser, removedUser] = await Promise.all([
      book(actor, 5, 6, { maPhong: target.id }),
      request("DELETE", `/api/users?id=${actor.id}`, { token: adminToken }),
    ]);
    const statuses = `${byDeletedUser.status}/${removedUser.status}`;
    assert.ok(["201/409", "401/200"].includes(statuses), statuses);

    const [intoDeletedRoom, removedRoom] = await Promise.all([
      book(guest, 15, 16, { maPhong: target.id }),
      request("DELETE", `/api/phong-thue/${target.id}`, { token: signToken(host.id) }),
    ]);
    assert.ok([201, 404].includes(intoDeletedRoom.status), String(intoDeletedRoom.status));
    assert.ok([200, 409].includes(removedRoom.status), String(removedRoom.status));
  }
});

test("sửa và huỷ cùng một đơn cùng lúc không gây lỗi 500", async () => {
  for (let round = 0; round < 10; round += 1) {
    const { id } = await createRow(5, 8);
    const [updated, removed] = await Promise.all([
      send(guest, "PUT", `/${id}`, buildBooking(5, 7)),
      send(guest, "DELETE", `/${id}`),
    ]);
    assert.ok([200, 404].includes(updated.status), String(updated.status));
    assert.equal(removed.status, 200);
  }
});
