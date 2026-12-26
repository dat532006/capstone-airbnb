import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import express from "express";
import { z } from "zod";
import { AppError } from "../src/common/app-error.js";
import { toPage, toSkipTake } from "../src/common/pagination.js";
import {
  dayField,
  idText,
  optionalText,
  paginationSchema,
  requiredText,
} from "../src/common/validators.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
import { validate } from "../src/middlewares/validate.js";
import { createClient, startServer } from "./helpers/server.js";

let server;
let request;

before(async () => {
  const app = express();
  const bodySchema = z.object({ ten: requiredText("Tên", 10), ngay: dayField("Ngày") });
  app.use(express.json());
  app.post("/thu", validate({ query: paginationSchema, body: bodySchema }), (req, res) =>
    res.json({ query: res.locals.query, body: res.locals.body }),
  );
  app.get("/loi-co-chu-dich", () => {
    throw new AppError(409, "Trùng");
  });
  app.get("/loi-bat-ngo", async () => {
    throw new Error("chi tiết nội bộ");
  });
  app.use(errorHandler);
  server = await startServer(app);
  request = createClient(server.baseUrl);
});

after(() => server.stop());

test("dữ liệu hợp lệ được chuẩn hoá, trường lạ bị bỏ qua", async () => {
  const { body } = await request("POST", "/thu?pageIndex=2", {
    body: { ten: "  An ", ngay: "2027-01-10", role: "ADMIN" },
  });
  assert.deepEqual(body, {
    query: { pageIndex: 2, pageSize: 10 },
    body: { ten: "An", ngay: "2027-01-10T00:00:00.000Z" },
  });
});

test("gom lỗi của mọi phần vào một phản hồi 400", async () => {
  const { status, body } = await request("POST", "/thu?pageSize=51", {
    body: { ten: "   ", ngay: "2027-02-30" },
  });
  assert.equal(status, 400);
  assert.equal(body.content, null);
  assert.deepEqual(body.errors, [
    { field: "pageSize", message: "pageSize phải là số nguyên từ 1 đến 50" },
    { field: "ten", message: "Tên không được để trống" },
    { field: "ngay", message: "Ngày phải là ngày có thật, dạng YYYY-MM-DD" },
  ]);
});

test("thiếu body và body không phải object đều trả 400", async () => {
  const missing = await request("POST", "/thu");
  assert.deepEqual(
    missing.body.errors.map(({ message }) => message),
    ["Tên là bắt buộc", "Ngày là bắt buộc"],
  );
  assert.equal((await request("POST", "/thu", { body: [] })).status, 400);
});

test("lỗi có chủ đích giữ nguyên thông báo, lỗi bất ngờ không lộ chi tiết", async (t) => {
  t.mock.method(console, "error", () => {});
  const known = await request("GET", "/loi-co-chu-dich");
  assert.deepEqual([known.status, known.body.message], [409, "Trùng"]);
  const unknown = await request("GET", "/loi-bat-ngo");
  assert.equal(unknown.status, 500);
  assert.doesNotMatch(JSON.stringify(unknown.body), /nội bộ/);
});

test("ngày lấy đúng phần client ghi và phải có thật", () => {
  const field = dayField("Ngày");
  for (const text of [" 2027-01-10 ", "2027-01-10T23:30:00+07:00", "2027-01-10T14:00:00Z"]) {
    assert.deepEqual(field.parse(text), new Date("2027-01-10"), text);
  }
  for (const text of ["2027-02-30", "2027-02-30T14:00:00Z", "2027-1-5", "10/01/2027", "", null, 5]) {
    assert.equal(field.safeParse(text).success, false, String(text));
  }
});

test("id chỉ nhận số nguyên từ 1 đến 2147483647", () => {
  const field = idText("Id");
  assert.equal(field.parse("2147483647"), 2147483647);
  for (const text of ["0", "-1", "1.5", "1e3", "0x10", "abc", " 1", "2147483648"]) {
    assert.equal(field.safeParse(text).success, false, text);
  }
});

test("chuỗi chứa ký tự NUL bị từ chối, chuỗi không bắt buộc rỗng thành null", () => {
  assert.equal(requiredText("Tên", 10).safeParse("a\u0000b").success, false);
  assert.equal(optionalText("Mô tả", 10).safeParse("a\u0000b").success, false);
  for (const value of [undefined, null, "", "  "]) {
    assert.equal(optionalText("Mô tả", 10).parse(value), null);
  }
  assert.equal(optionalText("Mô tả", 10).parse(" ổn "), "ổn");
});

test("phân trang có mặc định, giới hạn và đúng dạng trả về", () => {
  const query = paginationSchema.parse({ pageIndex: "3", pageSize: "20" });
  assert.deepEqual(toSkipTake(query), { skip: 40, take: 20 });
  assert.deepEqual(toPage([1], 41, query), { pageIndex: 3, pageSize: 20, totalRow: 41, data: [1] });
  for (const pageIndex of ["0", "", "abc", "2147483648", "99999999999999999999"]) {
    assert.equal(paginationSchema.safeParse({ pageIndex }).success, false, pageIndex);
  }
});
