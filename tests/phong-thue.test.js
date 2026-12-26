import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { app } from "../src/app.js";
import { prisma } from "../src/common/prisma.js";
import { signToken } from "../src/common/token.js";
import {
  createLocationRow,
  createRoomRow,
  createUserRow,
  resetDatabase,
  toDate,
} from "./helpers/database.js";
import { createImageForm, listUploads, PNG, resetUploads } from "./helpers/images.js";
import { createClient, startServer } from "./helpers/server.js";

const UNKNOWN_ID = 2147483647;
const NO_AMENITIES = {
  mayGiat: false,
  banLa: false,
  tivi: false,
  dieuHoa: false,
  wifi: false,
  bep: false,
  doXe: false,
  hoBoi: false,
  banUi: false,
};
let server;
let request;
let host;
let guest;
let admin;
let location;
let room;

before(async () => {
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

beforeEach(async () => {
  resetUploads();
  await resetDatabase();
  admin = await createUserRow("admin@example.com", { role: "ADMIN" });
  host = await createUserRow("chu@example.com", { name: "Chủ Phòng" });
  guest = await createUserRow("khach@example.com");
  location = await createLocationRow();
  room = await createRoomRow(host.id, location.id);
});

after(async () => {
  resetUploads();
  await server.stop();
  await prisma.$disconnect();
});

const send = (actor, method, path, options) =>
  request(method, `/api/phong-thue${path}`, { ...options, token: actor && signToken(actor.id) });

const upload = (actor, maPhong, form = createImageForm()) =>
  send(actor, "POST", `/upload-hinh-phong?maPhong=${maPhong}`, { form });

const buildRoom = (data = {}) => ({
  tenPhong: "Căn hộ ven sông",
  khach: 4,
  phongNgu: 2,
  giuong: 2,
  phongTam: 1,
  moTa: "Gần chợ",
  giaTien: 850000,
  maViTri: location.id,
  ...data,
});

const ids = ({ body }) => (body.content.data ?? body.content).map(({ id }) => id);
const readRoom = () => prisma.phong.findUnique({ where: { id: room.id } });

test("ai cũng xem được phòng, kèm vị trí và chủ phòng nhưng không lộ email", async () => {
  const { status, body } = await send(null, "GET", `/${room.id}`);
  assert.equal(status, 200);
  assert.deepEqual(body.content, {
    ...NO_AMENITIES,
    id: room.id,
    tenPhong: "Nhà gỗ",
    khach: 4,
    phongNgu: 1,
    giuong: 2,
    phongTam: 1,
    moTa: null,
    giaTien: 500000,
    maViTri: location.id,
    hinhAnh: null,
    viTri: { id: location.id, tenViTri: "Hồ Xuân Hương", tinhThanh: "Đà Lạt" },
    nguoiTao: { id: host.id, name: "Chủ Phòng", avatar: null },
  });
  assert.equal((await send(null, "GET", `/${UNKNOWN_ID}`)).status, 404);
  assert.equal((await send(null, "GET", "/abc")).status, 400);
});

test("danh sách, tìm theo tên và theo vị trí", async () => {
  const other = await createLocationRow({ tenViTri: "Mỹ Khê" });
  const beach = await createRoomRow(host.id, other.id, { tenPhong: "Căn hộ Biển 100%" });
  const empty = await createLocationRow({ tenViTri: "Phố cổ" });

  assert.deepEqual(ids(await send(null, "GET", "")), [beach.id, room.id]);

  const byLocation = (maViTri) => send(null, "GET", `/lay-phong-theo-vi-tri?maViTri=${maViTri}`);
  assert.deepEqual(ids(await byLocation(other.id)), [beach.id]);
  assert.deepEqual(ids(await byLocation(empty.id)), []);
  assert.equal((await byLocation(UNKNOWN_ID)).status, 404);
  assert.equal((await send(null, "GET", "/lay-phong-theo-vi-tri")).status, 400);

  const search = (query) => send(null, "GET", `/phan-trang-tim-kiem?${query}`);
  assert.deepEqual(ids(await search("keyword=can%20ho%20bien")), [beach.id]);
  assert.deepEqual(ids(await search("keyword=%25")), [beach.id]);
  const { data, ...paging } = (await search("pageSize=1&pageIndex=2")).body.content;
  assert.deepEqual([data[0].id, paging], [room.id, { pageIndex: 2, pageSize: 1, totalRow: 2 }]);
});

test("người tạo phòng luôn là người trong token", async () => {
  assert.equal((await send(null, "POST", "", { body: buildRoom() })).status, 401);
  const extra = { id: 1, hinhAnh: "http://la.example.com/a.png", maNguoiTao: admin.id, wifi: true };
  const { status, body } = await send(guest, "POST", "", { body: buildRoom(extra) });
  assert.equal(status, 201);
  assert.equal(body.content.nguoiTao.id, guest.id);
  assert.equal(body.content.hinhAnh, null);
  assert.deepEqual([body.content.wifi, body.content.bep], [true, false]);
});

test("dữ liệu phòng không hợp lệ trả 400 đúng trường", async () => {
  const cases = [
    ["tenPhong", ""],
    ["khach", 0],
    ["khach", 51],
    ["khach", "4"],
    ["khach", 1.5],
    ["phongNgu", -1],
    ["giuong", null],
    ["giaTien", 0],
    ["giaTien", 2147483648],
    ["moTa", "a".repeat(2001)],
    ["wifi", "true"],
    ["maViTri", undefined],
  ];
  for (const [field, value] of cases) {
    const { status, body } = await send(host, "POST", "", { body: buildRoom({ [field]: value }) });
    assert.equal(status, 400, `${field}: ${value}`);
    assert.deepEqual(body.errors.map((error) => error.field), [field]);
  }
  const noLocation = await send(host, "POST", "", { body: buildRoom({ maViTri: UNKNOWN_ID }) });
  assert.deepEqual([noLocation.status, noLocation.body.message], [404, "Không tìm thấy vị trí"]);
  assert.equal(await prisma.phong.count(), 1);
});

test("chủ phòng và admin sửa được, người tạo không đổi", async () => {
  for (const actor of [host, admin]) {
    const body = buildRoom({ tenPhong: `Sửa bởi ${actor.email}`, maNguoiTao: actor.id });
    const res = await send(actor, "PUT", `/${room.id}`, { body });
    assert.equal(res.status, 200);
    assert.equal(res.body.content.tenPhong, body.tenPhong);
    assert.equal(res.body.content.nguoiTao.id, host.id);
  }
  const noLocation = buildRoom({ maViTri: UNKNOWN_ID });
  assert.equal((await send(host, "PUT", `/${room.id}`, { body: noLocation })).status, 404);
  assert.equal((await send(host, "PUT", `/${UNKNOWN_ID}`, { body: buildRoom() })).status, 404);
});

test("người khác không sửa, không xoá, không đổi được ảnh", async () => {
  await upload(host, room.id);
  const before = await readRoom();
  const uploadsBefore = listUploads();

  assert.equal((await send(guest, "PUT", `/${room.id}`, { body: buildRoom() })).status, 403);
  assert.equal((await send(guest, "DELETE", `/${room.id}`)).status, 403);
  assert.equal((await upload(guest, room.id)).status, 403);
  assert.equal((await upload(null, room.id)).status, 401);

  assert.deepEqual(await readRoom(), before);
  assert.deepEqual(listUploads(), uploadsBefore);
});

test("chủ phòng đổi ảnh, ảnh mới mở được", async () => {
  await upload(host, room.id);
  const { status, body } = await upload(host, room.id);
  assert.equal(status, 200);
  const file = await fetch(server.baseUrl + body.content.hinhAnh);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), PNG);
  assert.equal(listUploads().length, 1);
  assert.equal((await upload(host, UNKNOWN_ID)).status, 404);
});

test("sửa thông tin phòng không làm mất ảnh", async () => {
  const { body } = await upload(host, room.id);
  const updated = await send(host, "PUT", `/${room.id}`, { body: buildRoom({ hinhAnh: "" }) });
  assert.equal(updated.body.content.hinhAnh, body.content.hinhAnh);
});

test("xoá phòng thì xoá cả ảnh, phòng có đơn đặt thì không xoá được", async () => {
  await upload(host, room.id);
  await prisma.datPhong.create({
    data: {
      maPhong: room.id,
      maNguoiDung: guest.id,
      ngayDen: toDate("2027-01-10"),
      ngayDi: toDate("2027-01-12"),
      soLuongKhach: 1,
      giaTien: 1,
    },
  });
  assert.equal((await send(host, "DELETE", `/${room.id}`)).status, 409);
  assert.equal(listUploads().length, 1);

  await prisma.datPhong.deleteMany();
  const removed = await send(host, "DELETE", `/${room.id}`);
  assert.deepEqual([removed.status, removed.body.content], [200, { id: room.id }]);
  assert.deepEqual(listUploads(), []);
  assert.equal((await send(host, "DELETE", `/${room.id}`)).status, 404);
});
