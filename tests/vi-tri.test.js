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
import { createImageForm, JPG, listUploads, PNG, resetUploads, WEBP } from "./helpers/images.js";
import { createClient, startServer } from "./helpers/server.js";

const LOCATION = { tenViTri: "Mỹ Khê", tinhThanh: "Đà Nẵng", quocGia: "Việt Nam" };
let server;
let request;
let user;
let admin;

before(async () => {
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

beforeEach(async () => {
  resetUploads();
  await resetDatabase();
  admin = await createUserRow("admin@example.com", { role: "ADMIN" });
  user = await createUserRow("khach@example.com");
});

after(async () => {
  resetUploads();
  await server.stop();
  await prisma.$disconnect();
});

const send = (actor, method, path, options) =>
  request(method, `/api/vi-tri${path}`, { ...options, token: actor && signToken(actor.id) });

const upload = (actor, id, form = createImageForm()) =>
  send(actor, "POST", `/upload-hinh-vitri?maViTri=${id}`, { form });

test("ai cũng xem và tìm được vị trí, không phân biệt dấu", async () => {
  const daLat = await createLocationRow();
  const daNang = await createLocationRow(LOCATION);
  const names = ({ body }) => (body.content.data ?? body.content).map(({ tenViTri }) => tenViTri);

  assert.deepEqual(names(await send(null, "GET", "")), ["Mỹ Khê", "Hồ Xuân Hương"]);
  assert.deepEqual((await send(null, "GET", `/${daNang.id}`)).body.content, daNang);
  assert.equal((await send(null, "GET", "/2147483647")).status, 404);

  const search = (keyword) => send(null, "GET", `/phan-trang-tim-kiem?keyword=${keyword}`);
  assert.deepEqual(names(await search("da%20lat")), [daLat.tenViTri]);
  assert.deepEqual(names(await search("MY%20KHE")), [daNang.tenViTri]);
  assert.equal((await search("viet%20nam")).body.content.totalRow, 2);
  assert.deepEqual(names(await search("%25")), []);
});

test("chỉ admin thêm, sửa, xoá và đổi ảnh", async () => {
  const { id } = await createLocationRow();
  const calls = [
    ["POST", "", { body: LOCATION }],
    ["PUT", `/${id}`, { body: LOCATION }],
    ["DELETE", `/${id}`],
    ["POST", `/upload-hinh-vitri?maViTri=${id}`, { form: createImageForm() }],
  ];
  for (const [method, path, options] of calls) {
    assert.equal((await send(null, method, path, options)).status, 401, `${method} ${path}`);
    assert.equal((await send(user, method, path, options)).status, 403, `${method} ${path}`);
  }
  assert.equal(await prisma.viTri.count(), 1);
  assert.deepEqual(listUploads(), []);
});

test("admin thêm và sửa vị trí, id và hinhAnh gửi kèm bị bỏ qua", async () => {
  const extra = { id: 999, hinhAnh: "http://la.example.com/a.png" };
  const created = await send(admin, "POST", "", { body: { ...LOCATION, ...extra } });
  const { id, ...rest } = created.body.content;
  assert.equal(created.status, 201);
  assert.notEqual(id, 999);
  assert.deepEqual(rest, { ...LOCATION, hinhAnh: null });

  const body = { ...LOCATION, tenViTri: "Sơn Trà", ...extra };
  const updated = await send(admin, "PUT", `/${id}`, { body });
  assert.deepEqual(updated.body.content, { ...LOCATION, id, tenViTri: "Sơn Trà", hinhAnh: null });
  assert.equal((await send(admin, "PUT", "/2147483647", { body: LOCATION })).status, 404);
  assert.equal((await send(admin, "POST", "", { body: { tenViTri: " " } })).body.errors.length, 3);
});

test("xoá vị trí thì xoá cả ảnh, vị trí đang có phòng thì không xoá được", async () => {
  const { id } = await createLocationRow();
  await upload(admin, id);
  const room = await createRoomRow(user.id, id);
  assert.equal((await send(admin, "DELETE", `/${id}`)).status, 409);
  assert.equal(listUploads().length, 1);

  await prisma.phong.delete({ where: { id: room.id } });
  const removed = await send(admin, "DELETE", `/${id}`);
  assert.deepEqual([removed.status, removed.body.content], [200, { id }]);
  assert.deepEqual(listUploads(), []);
  assert.equal((await send(admin, "DELETE", `/${id}`)).status, 404);
});

test("ảnh tải lên mở được, ảnh mới thay ảnh cũ", async () => {
  const { id } = await createLocationRow();
  for (const [image, extension] of [[PNG, "png"], [JPG, "jpg"], [WEBP, "webp"]]) {
    const { status, body } = await upload(admin, id, createImageForm(image));
    assert.equal(status, 200);
    assert.match(body.content.hinhAnh, new RegExp(`^/images/vi-tri-.+\\.${extension}$`));

    const file = await fetch(server.baseUrl + body.content.hinhAnh);
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), image);
    assert.equal(listUploads().length, 1);
  }
});

test("file không hợp lệ bị từ chối và không để lại gì", async () => {
  const { id } = await createLocationRow();
  const twoFiles = createImageForm();
  twoFiles.append("formFile", new Blob([PNG]), "hai.png");
  const longText = createImageForm();
  longText.append("ghiChu", "x".repeat(2000));
  const manyFields = createImageForm();
  for (let index = 0; index < 11; index += 1) manyFields.append("ghiChu", "x");
  const cases = {
    "trường chữ quá dài": [longText, 400],
    "quá nhiều trường chữ": [manyFields, 400],
    "file văn bản đổi đuôi": [createImageForm(Buffer.from("khong phai anh")), 400],
    "file rỗng": [createImageForm(Buffer.alloc(0)), 400],
    "sai tên trường": [createImageForm(PNG, "file"), 400],
    "hai file": [twoFiles, 400],
    "thiếu file": [new FormData(), 400],
    "quá 5MB": [createImageForm(Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)])), 413],
  };
  for (const [name, [form, expected]] of Object.entries(cases)) {
    assert.equal((await upload(admin, id, form)).status, expected, name);
  }
  assert.equal((await upload(admin, 2147483647)).status, 404);
  assert.equal((await upload(admin, "abc")).status, 400);
  assert.deepEqual(listUploads(), []);
  assert.equal((await prisma.viTri.findUnique({ where: { id } })).hinhAnh, null);
});

test("ghi database lỗi thì giữ ảnh cũ và xoá ảnh mới", async (t) => {
  t.mock.method(console, "error", () => {});
  const { id } = await createLocationRow();
  const { body } = await upload(admin, id);
  await prisma.$executeRaw`ALTER TABLE vi_tri ADD CONSTRAINT loi_thu CHECK (hinh_anh IS NULL) NOT VALID`;
  t.after(() => prisma.$executeRaw`ALTER TABLE vi_tri DROP CONSTRAINT loi_thu`);

  assert.equal((await upload(admin, id)).status, 500);
  assert.deepEqual(listUploads(), [body.content.hinhAnh.replace("/images/", "")]);
});

test("người dùng đổi avatar của chính mình, xoá người dùng thì xoá avatar", async () => {
  const uploadAvatar = (token) =>
    request("POST", "/api/users/upload-avatar", { form: createImageForm(), token });
  assert.equal((await uploadAvatar()).status, 401);
  assert.deepEqual(listUploads(), []);

  await uploadAvatar(signToken(user.id));
  const { status, body } = await uploadAvatar(signToken(user.id));
  assert.deepEqual([status, body.content.id], [200, user.id]);
  assert.match(body.content.avatar, /^\/images\/avatar-/);
  assert.ok(!("password" in body.content));
  assert.equal(listUploads().length, 1);

  await request("DELETE", `/api/users?id=${user.id}`, { token: signToken(admin.id) });
  assert.deepEqual(listUploads(), []);
});
