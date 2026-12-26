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
let server;
let request;
let host;
let guest;
let location;
let smallRoom;
let bigRoom;

before(async () => {
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

beforeEach(async () => {
  await resetDatabase();
  host = await createUserRow("chu@example.com");
  guest = await createUserRow("khach@example.com");
  location = await createLocationRow();
  const beach = await createLocationRow({ tenViTri: "Mỹ Khê" });
  smallRoom = await createRoomRow(host.id, location.id, { khach: 2 });
  bigRoom = await createRoomRow(host.id, beach.id, { khach: 6 });
});

after(async () => {
  await server.stop();
  await prisma.$disconnect();
});

const day = (offset) => addDays(getToday(), offset);
const dayText = (offset) => day(offset).toISOString().slice(0, 10);
const createRow = (from, to) =>
  createBookingRow(smallRoom.id, guest.id, { ngayDen: day(from), ngayDi: day(to) });

const search = (from, to, query = "") =>
  request(
    "GET",
    `/api/phong-thue/tim-phong-trong?ngayDen=${dayText(from)}&ngayDi=${dayText(to)}${query}`,
  );
const findIds = async (...args) =>
  (await search(...args)).body.content.data.map(({ id }) => id);

test("phòng đã đặt biến mất đúng khoảng ngày đó và hiện lại sau khi huỷ", async () => {
  const all = [bigRoom.id, smallRoom.id];
  const { id } = await createRow(10, 15);
  for (const [from, to] of [[10, 15], [9, 11], [14, 16], [11, 12], [8, 20]]) {
    assert.deepEqual(await findIds(from, to), [bigRoom.id], `${from} đến ${to}`);
  }
  assert.deepEqual(await findIds(5, 10), all);
  assert.deepEqual(await findIds(15, 18), all);

  const token = signToken(guest.id);
  assert.equal((await request("DELETE", `/api/dat-phong/${id}`, { token })).status, 200);
  assert.deepEqual(await findIds(10, 15), all);
});

test("lọc theo số khách và vị trí, có phân trang", async () => {
  assert.deepEqual(await findIds(1, 2, "&soLuongKhach=3"), [bigRoom.id]);
  assert.deepEqual(await findIds(1, 2, "&soLuongKhach=7"), []);
  assert.deepEqual(await findIds(1, 2, `&maViTri=${location.id}`), [smallRoom.id]);
  assert.deepEqual(await findIds(1, 2, `&maViTri=${UNKNOWN_ID}`), []);

  const { data, ...paging } = (await search(1, 2, "&pageSize=1&pageIndex=2")).body.content;
  assert.deepEqual(paging, { pageIndex: 2, pageSize: 1, totalRow: 2 });
  assert.equal(data[0].id, smallRoom.id);
  assert.equal(data[0].viTri.tenViTri, "Hồ Xuân Hương");
});

test("thiếu ngày hoặc ngày sai quy tắc trả 400", async () => {
  assert.equal((await request("GET", "/api/phong-thue/tim-phong-trong")).status, 400);
  for (const [from, to] of [[-1, 2], [5, 5], [5, 36], [366, 367]]) {
    assert.equal((await search(from, to)).status, 400, `${from} đến ${to}`);
  }
  assert.equal((await search(1, 2, "&soLuongKhach=0")).status, 400);
});

test("lịch đã đặt công khai, chỉ có ngày và bỏ các đơn đã xong", async () => {
  await createRow(10, 12);
  await createRow(-1, 1);
  await createRow(-3, -1);
  const { status, body } = await request("GET", `/api/phong-thue/${smallRoom.id}/lich-da-dat`);
  assert.equal(status, 200);
  assert.deepEqual(body.content, [
    { ngayDen: day(-1).toISOString(), ngayDi: day(1).toISOString() },
    { ngayDen: day(10).toISOString(), ngayDi: day(12).toISOString() },
  ]);
  assert.equal((await request("GET", `/api/phong-thue/${UNKNOWN_ID}/lich-da-dat`)).status, 404);
});

test("chỉ chủ phòng và admin xem được các đơn của phòng", async () => {
  const { id } = await createRow(10, 12);
  const admin = await createUserRow("admin@example.com", { role: "ADMIN" });
  const listByRoom = (actor, maPhong) =>
    request("GET", `/api/dat-phong/lay-theo-phong/${maPhong}`, {
      token: actor && signToken(actor.id),
    });

  for (const actor of [host, admin]) {
    const { status, body } = await listByRoom(actor, smallRoom.id);
    assert.deepEqual([status, body.content.map((booking) => booking.id)], [200, [id]]);
    assert.equal(body.content[0].nguoiDung.id, guest.id);
  }
  assert.equal((await listByRoom(guest, smallRoom.id)).status, 403);
  assert.equal((await listByRoom(null, smallRoom.id)).status, 401);
  assert.equal((await listByRoom(host, UNKNOWN_ID)).status, 404);
});
