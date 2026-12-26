import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { after, before, test } from "node:test";
import bcrypt from "bcryptjs";
import { addDays, getToday } from "../src/common/dates.js";
import { prisma } from "../src/common/prisma.js";
import { createUserRow, resetDatabase } from "./helpers/database.js";

const ADMIN = { ADMIN_EMAIL: " Admin@Example.com ", ADMIN_PASSWORD: "matkhau-admin" };

const runSeed = (variables) =>
  new Promise((resolve) => {
    const env = { ...process.env, ...variables };
    execFile(process.execPath, ["prisma/seed.js"], { env }, (err, stdout, stderr) =>
      resolve({ exitCode: err?.code ?? 0, stdout, stderr }),
    );
  });

const countRows = () =>
  Promise.all(
    ["nguoiDung", "viTri", "phong", "datPhong", "binhLuan"].map((model) => prisma[model].count()),
  );

before(resetDatabase);

after(async () => {
  await resetDatabase();
  await prisma.$disconnect();
});

test("thiếu mật khẩu admin thì báo lỗi rõ ràng và không ghi gì", async () => {
  const { exitCode, stderr } = await runSeed({ ...ADMIN, ADMIN_PASSWORD: "" });
  assert.equal(exitCode, 1);
  assert.match(stderr, /ADMIN_PASSWORD: Mật khẩu phải có ít nhất 6 ký tự/);
  assert.deepEqual(await countRows(), [0, 0, 0, 0, 0]);
});

test("ADMIN_EMAIL là email của tài khoản thường thì báo lỗi, không báo nhầm là đã có admin", async () => {
  const { id } = await createUserRow("admin@example.com");
  const { exitCode, stderr } = await runSeed(ADMIN);
  assert.equal(exitCode, 1);
  assert.match(stderr, /Hãy đổi ADMIN_EMAIL/);
  assert.deepEqual(await countRows(), [1, 0, 0, 0, 0]);
  await prisma.nguoiDung.delete({ where: { id } });
});

test("chạy hai lần không lỗi và không sinh dữ liệu trùng", async () => {
  const expected = [4, 6, 15, 12, 8];
  assert.equal((await runSeed(ADMIN)).exitCode, 0);
  assert.deepEqual(await countRows(), expected);

  assert.equal((await runSeed({ ...ADMIN, ADMIN_PASSWORD: "mat-khau-khac" })).exitCode, 0);
  assert.deepEqual(await countRows(), expected);

  const admin = await prisma.nguoiDung.findUnique({ where: { email: "admin@example.com" } });
  assert.equal(admin.role, "ADMIN");
  assert.ok(await bcrypt.compare(ADMIN.ADMIN_PASSWORD, admin.password));
});

test("dữ liệu mẫu tuân theo quy tắc nghiệp vụ", async () => {
  const today = getToday();
  const bookings = await prisma.datPhong.findMany({ include: { phong: true } });
  for (const { soLuongKhach, giaTien, phong } of bookings) {
    assert.ok(soLuongKhach <= phong.khach);
    assert.equal(giaTien, phong.giaTien);
  }

  const comments = await prisma.binhLuan.findMany({ include: { phong: true } });
  const hasStayed = ({ maPhong, maNguoiBinhLuan }) =>
    bookings.some(
      (booking) =>
        booking.maPhong === maPhong &&
        booking.maNguoiDung === maNguoiBinhLuan &&
        booking.ngayDi <= today,
    );
  for (const comment of comments) {
    assert.notEqual(comment.maNguoiBinhLuan, comment.phong.maNguoiTao);
    assert.ok(hasStayed(comment));
    assert.ok(comment.ngayBinhLuan <= new Date());
  }
  assert.equal(bookings.filter(({ ngayDen }) => ngayDen > today).length, 3);
});

test("hôm nay tính theo giờ Việt Nam", () => {
  assert.deepEqual(getToday(new Date("2027-01-09T16:59:59Z")), new Date("2027-01-09"));
  assert.deepEqual(getToday(new Date("2027-01-09T17:00:00Z")), new Date("2027-01-10"));
  assert.deepEqual(addDays(new Date("2027-02-28"), 1), new Date("2027-03-01"));
});
