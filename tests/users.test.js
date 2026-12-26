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
} from "./helpers/database.js";
import { createClient, startServer } from "./helpers/server.js";

let server;
let request;
let user;
let admin;

before(async () => {
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

beforeEach(async () => {
  await resetDatabase();
  admin = await createUserRow("admin@example.com", { name: "Quản Trị", role: "ADMIN" });
  user = await createUserRow("dat@example.com", { name: "Trần Đạt", phone: "0901234567" });
});

after(async () => {
  await server.stop();
  await prisma.$disconnect();
});

const send = (actor, method, path, body) =>
  request(method, `/api/users${path}`, { body, token: actor && signToken(actor.id) });

const PROFILE = { name: "Tên Mới", email: "moi@example.com" };
const names = ({ body }) => (body.content.data ?? body.content).map(({ name }) => name);

test("API quản trị từ chối khách và USER", async () => {
  const calls = [
    ["GET", ""],
    ["POST", "", {}],
    ["DELETE", `?id=${admin.id}`],
    ["GET", "/phan-trang-tim-kiem"],
    ["GET", "/search/an"],
  ];
  for (const [method, path, body] of calls) {
    assert.equal((await send(null, method, path, body)).status, 401, `${method} ${path}`);
    assert.equal((await send(user, method, path, body)).status, 403, `${method} ${path}`);
  }
  assert.equal(await prisma.nguoiDung.count(), 2);
});

test("admin xem danh sách mới nhất trước, không có mật khẩu", async () => {
  const res = await send(admin, "GET", "");
  assert.deepEqual(names(res), ["Trần Đạt", "Quản Trị"]);
  assert.doesNotMatch(JSON.stringify(res.body), /password|hash/);
});

test("tìm theo tên không phân biệt dấu và hoa thường", async () => {
  assert.deepEqual(names(await send(admin, "GET", "/search/tran%20dat")), ["Trần Đạt"]);
  assert.deepEqual(names(await send(admin, "GET", "/search/example")), []);
  assert.deepEqual(names(await send(admin, "GET", "/search/%25")), []);
});

test("tìm kiếm phân trang theo tên và email", async () => {
  for (const index of [1, 2, 3]) await createUserRow(`khach${index}@example.com`);
  const search = (query) => send(admin, "GET", `/phan-trang-tim-kiem?${query}`);

  const { data, ...paging } = (await search("pageIndex=2&pageSize=2")).body.content;
  assert.equal(data.length, 2);
  assert.deepEqual(paging, { pageIndex: 2, pageSize: 2, totalRow: 5 });

  assert.equal((await search("keyword=KHACH")).body.content.totalRow, 3);
  assert.deepEqual(names(await search("keyword=dat@")), ["Trần Đạt"]);
  assert.deepEqual(names(await search("keyword=datdat")), []);
  assert.deepEqual(names(await search("keyword=_")), []);
  assert.deepEqual((await search("pageIndex=2147483647&pageSize=50")).body.content.data, []);
  assert.equal((await search("pageIndex=0")).status, 400);
});

test("USER chỉ xem được mình, id của người khác luôn trả 403", async () => {
  const own = await send(user, "GET", `/${user.id}`);
  assert.deepEqual([own.status, own.body.content.email], [200, "dat@example.com"]);
  assert.equal((await send(user, "GET", `/${admin.id}`)).status, 403);
  assert.equal((await send(user, "GET", "/2147483647")).status, 403);
  assert.equal((await send(admin, "GET", `/${user.id}`)).status, 200);
  assert.equal((await send(admin, "GET", "/2147483647")).status, 404);
  assert.equal((await send(admin, "GET", "/abc")).status, 400);
});

test("USER sửa hồ sơ của mình, role gửi kèm bị bỏ qua", async () => {
  for (const role of ["ADMIN", "string"]) {
    const { status, body } = await send(user, "PUT", `/${user.id}`, { ...PROFILE, role });
    assert.equal(status, 200);
    assert.equal(body.content.role, "USER");
    assert.equal(body.content.name, "Tên Mới");
    assert.equal(body.content.phone, null);
  }
});

test("sửa hồ sơ không đổi được mật khẩu", async () => {
  await send(user, "PUT", `/${user.id}`, { ...PROFILE, password: "mat-khau-moi" });
  const { password } = await prisma.nguoiDung.findUnique({ where: { id: user.id } });
  assert.equal(password, user.password);
});

test("USER không sửa được người khác", async () => {
  assert.equal((await send(user, "PUT", `/${admin.id}`, PROFILE)).status, 403);
  const { email } = await prisma.nguoiDung.findUnique({ where: { id: admin.id } });
  assert.equal(email, "admin@example.com");
});

test("admin đổi quyền người khác nhưng không tự hạ quyền", async () => {
  const promoted = await send(admin, "PUT", `/${user.id}`, { ...PROFILE, role: "ADMIN" });
  assert.equal(promoted.body.content.role, "ADMIN");
  const kept = await send(admin, "PUT", `/${user.id}`, PROFILE);
  assert.equal(kept.body.content.role, "ADMIN");

  const own = { name: "Quản Trị", email: "admin@example.com" };
  assert.equal((await send(admin, "PUT", `/${admin.id}`, { ...own, role: "USER" })).status, 409);
  assert.equal((await send(admin, "PUT", `/${admin.id}`, { ...own, role: "ADMIN" })).status, 200);
  assert.equal((await send(admin, "PUT", `/${admin.id}`, { ...own, role: "SEP" })).status, 400);
});

test("sửa sang email đã có trả 409, sửa người không tồn tại trả 404", async () => {
  const taken = { ...PROFILE, email: "ADMIN@example.com" };
  assert.equal((await send(user, "PUT", `/${user.id}`, taken)).status, 409);
  assert.equal((await send(admin, "PUT", "/2147483647", PROFILE)).status, 404);
});

test("admin thêm người dùng kèm vai trò", async () => {
  const body = { ...PROFILE, password: "matkhau123" };
  const created = await send(admin, "POST", "", { ...body, role: "ADMIN" });
  assert.deepEqual([created.status, created.body.content.role], [201, "ADMIN"]);
  assert.equal((await send(admin, "POST", "", body)).status, 409);
  const other = await send(admin, "POST", "", { ...body, email: "khac@example.com" });
  assert.equal(other.body.content.role, "USER");
});

test("admin xoá người dùng, nhưng không xoá mình hay người đang có phòng", async () => {
  assert.equal((await send(admin, "DELETE", `?id=${admin.id}`)).status, 409);

  const location = await createLocationRow();
  const room = await createRoomRow(user.id, location.id);
  assert.equal((await send(admin, "DELETE", `?id=${user.id}`)).status, 409);

  await prisma.phong.delete({ where: { id: room.id } });
  const removed = await send(admin, "DELETE", `?id=${user.id}`);
  assert.deepEqual([removed.status, removed.body.content], [200, { id: user.id }]);
  assert.equal((await send(admin, "DELETE", `?id=${user.id}`)).status, 404);
  assert.equal((await send(admin, "DELETE", "")).status, 400);
});
