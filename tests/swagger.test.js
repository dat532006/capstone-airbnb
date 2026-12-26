import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { app } from "../src/app.js";
import { prisma } from "../src/common/prisma.js";
import { signinSchema } from "../src/modules/auth/auth.schema.js";
import {
  createCommentSchema,
  updateCommentSchema,
} from "../src/modules/binh-luan/binh-luan.schema.js";
import { bookingSchema } from "../src/modules/dat-phong/dat-phong.schema.js";
import { roomSchema } from "../src/modules/phong-thue/phong-thue.schema.js";
import {
  adminProfileSchema,
  createUserSchema,
  signupSchema,
} from "../src/modules/users/users.schema.js";
import { locationSchema } from "../src/modules/vi-tri/vi-tri.schema.js";
import { createClient, startServer } from "./helpers/server.js";

// Viết tay theo docs/02-api-contract.md, không sinh từ code.
const PUBLIC_APIS = `
POST /auth/signup
POST /auth/signin
GET /vi-tri
GET /vi-tri/phan-trang-tim-kiem
GET /vi-tri/{id}
GET /phong-thue
GET /phong-thue/lay-phong-theo-vi-tri
GET /phong-thue/phan-trang-tim-kiem
GET /phong-thue/tim-phong-trong
GET /phong-thue/{id}
GET /phong-thue/{id}/lich-da-dat
GET /binh-luan
GET /binh-luan/lay-binh-luan-theo-phong/{MaPhong}`;
const PRIVATE_APIS = `
GET /users
POST /users
DELETE /users
GET /users/phan-trang-tim-kiem
GET /users/{id}
PUT /users/{id}
GET /users/search/{TenNguoiDung}
POST /users/upload-avatar
POST /vi-tri
PUT /vi-tri/{id}
DELETE /vi-tri/{id}
POST /vi-tri/upload-hinh-vitri
POST /phong-thue
PUT /phong-thue/{id}
DELETE /phong-thue/{id}
POST /phong-thue/upload-hinh-phong
GET /dat-phong
POST /dat-phong
GET /dat-phong/{id}
PUT /dat-phong/{id}
DELETE /dat-phong/{id}
GET /dat-phong/lay-theo-nguoi-dung/{MaNguoiDung}
GET /dat-phong/lay-theo-phong/{MaPhong}
POST /binh-luan
PUT /binh-luan/{id}
DELETE /binh-luan/{id}`;
const toList = (text) => text.trim().split("\n").sort();

const BODY_SCHEMAS = {
  DangKy: signupSchema,
  DangNhap: signinSchema,
  TaoNguoiDung: createUserSchema,
  SuaNguoiDung: adminProfileSchema,
  NhapViTri: locationSchema,
  NhapPhong: roomSchema,
  NhapDatPhong: bookingSchema,
  TaoBinhLuan: createCommentSchema,
  SuaBinhLuan: updateCommentSchema,
};

let server;
let request;
let openapi;

before(async () => {
  server = await startServer(app);
  request = createClient(server.baseUrl);
  openapi = await (await fetch(`${server.baseUrl}/swagger/openapi.json`)).json();
});

after(async () => {
  await server.stop();
  await prisma.$disconnect();
});

const listOperations = () =>
  Object.entries(openapi.paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, operation]) => ({
      name: `${method.toUpperCase()} ${path}`,
      method: method.toUpperCase(),
      path,
      operation,
    })),
  );

test("tài liệu có đúng 39 API, ghi đúng API nào cần token", () => {
  const operations = listOperations();
  const namesOf = (list) => list.map(({ name }) => name).sort();
  const isPrivate = ({ operation }) => Boolean(operation.security);
  assert.equal(operations.length, 39);
  assert.deepEqual(namesOf(operations.filter(isPrivate)), toList(PRIVATE_APIS));
  assert.deepEqual(namesOf(operations.filter((item) => !isPrivate(item))), toList(PUBLIC_APIS));
});

test("mọi API trong tài liệu đều có thật và đòi token đúng như đã ghi", async () => {
  for (const { name, method, path, operation } of listOperations()) {
    const url = `/api${path.replace(/\{\w+\}/g, "2147483647")}`;
    const { status, body } = await request(method, url, {
      body: ["POST", "PUT"].includes(method) ? {} : undefined,
    });
    assert.notEqual(body.message, "Không tìm thấy đường dẫn", name);
    if (operation.security) assert.equal(status, 401, name);
    else assert.ok([200, 400, 404].includes(status), `${name}: ${status}`);
  }
});

test("tham số trong đường dẫn và mọi $ref đều được khai báo", () => {
  for (const { name, path, operation } of listOperations()) {
    const declared = operation.parameters.filter((item) => item.in === "path");
    const used = [...path.matchAll(/\{(\w+)\}/g)].map(([, param]) => param);
    assert.deepEqual(declared.map((item) => item.name), used, name);
  }
  for (const [, ref] of JSON.stringify(openapi).matchAll(/"#\/components\/schemas\/(\w+)"/g)) {
    assert.ok(openapi.components.schemas[ref], ref);
  }
});

test("body mẫu hợp lệ, trường bắt buộc khớp với phần kiểm tra dữ liệu", () => {
  for (const [name, zodSchema] of Object.entries(BODY_SCHEMAS)) {
    const { properties, required } = openapi.components.schemas[name];
    const example = Object.fromEntries(
      Object.entries(properties).map(([key, property]) => [key, property.example]),
    );
    assert.deepEqual(Object.keys(properties).sort(), Object.keys(zodSchema.shape).sort(), name);
    assert.ok(zodSchema.safeParse(example).success, `${name}: body mẫu không hợp lệ`);
    for (const key of Object.keys(properties)) {
      const { [key]: removed, ...rest } = example;
      const isRequired = !zodSchema.safeParse(rest).success;
      assert.equal(isRequired, required.includes(key), `${name}.${key}`);
    }
  }
});

test("mở được trang Swagger UI", async () => {
  const response = await fetch(`${server.baseUrl}/swagger/`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Capstone Airbnb API/);
});
