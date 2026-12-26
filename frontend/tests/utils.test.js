import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, countNights, formatDay, formatMoment, getToday, isDay } from "../src/utils/dates.js";
import { toSearchPath } from "../src/utils/search.js";
import { checkStay, readStay, toQuery } from "../src/utils/stay.js";

const day = (offset) => addDays(getToday(), offset);
const check = (from, to, ranges) => checkStay({ ngayDen: day(from), ngayDi: day(to) }, ranges);

test("ngày không phụ thuộc múi giờ của máy", () => {
  assert.equal(getToday(new Date("2027-01-09T17:00:00Z")), "2027-01-10");
  assert.equal(formatDay("2027-01-10T00:00:00.000Z"), "10/01/2027");
  assert.equal(formatMoment("2027-01-09T18:00:00.000Z"), "10/01/2027");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(countNights("2027-10-25", "2027-11-05"), 11);
  assert.deepEqual(["2027-02-30", "abc", null, "2027-1-1"].map(isDay), [false, false, false, false]);
});

test("báo sớm ngày sai quy tắc, tính cả hai đầu giới hạn", () => {
  for (const [from, to] of [[0, 1], [1, 31], [365, 366]]) assert.deepEqual(check(from, to), {});
  assert.ok(check(-1, 2).ngayDen);
  assert.ok(check(366, 367).ngayDen);
  for (const [from, to] of [[5, 5], [5, 4], [1, 32]]) assert.ok(check(from, to).ngayDi);
  assert.deepEqual(checkStay({ ngayDen: day(1), ngayDi: "" }), {});
});

test("báo trùng lịch, đến đúng ngày khách trước đi thì được", () => {
  // Đúng dạng server trả về, có cả phần giờ.
  const toDateTime = (offset) => `${day(offset)}T00:00:00.000Z`;
  const ranges = [{ ngayDen: toDateTime(10), ngayDi: toDateTime(15) }];
  for (const [from, to] of [[10, 15], [9, 11], [14, 16], [8, 20]]) {
    assert.match(check(from, to, ranges).ngayDen, /đã có người đặt/);
  }
  assert.deepEqual(check(5, 10, ranges), {});
  assert.deepEqual(check(15, 18, ranges), {});
});

test("chọn API theo điều kiện trên URL", () => {
  const pathOf = (query) => toSearchPath(new URLSearchParams(query)).replace("&pageSize=12", "");
  assert.equal(
    pathOf("maViTri=1&ngayDen=2027-01-10&ngayDi=2027-01-15&soLuongKhach=2&la=1"),
    "/phong-thue/tim-phong-trong?ngayDen=2027-01-10&ngayDi=2027-01-15&maViTri=1&soLuongKhach=2",
  );
  assert.equal(pathOf("maViTri=1&pageIndex=2"), "/phong-thue/lay-phong-theo-vi-tri?maViTri=1");
  assert.equal(
    pathOf("keyword=nhà gỗ&pageIndex=2"),
    "/phong-thue/phan-trang-tim-kiem?keyword=nh%C3%A0+g%E1%BB%97&pageIndex=2",
  );
  assert.equal(pathOf(""), "/phong-thue/phan-trang-tim-kiem?pageSize=12");
});

test("giá trị hỏng trên URL được bỏ qua", () => {
  const stay = readStay(new URLSearchParams("ngayDen=2027-02-30&ngayDi=2027-03-02&soLuongKhach=-1"));
  assert.deepEqual(stay, { ngayDen: "", ngayDi: "2027-03-02", soLuongKhach: "" });
  assert.equal(toQuery(stay), "?ngayDi=2027-03-02");
  assert.equal(toQuery({ a: "" }), "");
});
