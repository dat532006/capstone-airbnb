import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { isOverlapError } from "../src/common/database-errors.js";
import { prisma } from "../src/common/prisma.js";
import { lockRooms } from "../src/modules/dat-phong/lock-rooms.js";
import {
  createLocationRow,
  createRoomRow,
  createUserRow,
  resetDatabase,
  toDate,
} from "./helpers/database.js";

let host;
let guest;
let location;
let room;

beforeEach(async () => {
  await resetDatabase();
  [host, guest, location] = await Promise.all([
    createUserRow("chu@example.com"),
    createUserRow("khach@example.com"),
    createLocationRow(),
  ]);
  room = await createRoomRow(host.id, location.id);
});

after(() => prisma.$disconnect());

const book = (ngayDen, ngayDi, data = {}, client = prisma) =>
  client.datPhong.create({
    data: {
      maPhong: room.id,
      maNguoiDung: guest.id,
      ngayDen: toDate(ngayDen),
      ngayDi: toDate(ngayDi),
      soLuongKhach: 2,
      giaTien: room.giaTien,
      ...data,
    },
  });

const lockAndBook = (ngayDen, ngayDi) =>
  prisma.$transaction(async (tx) => {
    await lockRooms(tx, [room.id]);
    return book(ngayDen, ngayDi, {}, tx);
  });

const comment = (saoBinhLuan) =>
  prisma.binhLuan.create({
    data: { maPhong: room.id, maNguoiBinhLuan: guest.id, noiDung: "Phòng sạch", saoBinhLuan },
  });

test("nhiều đơn trùng ngày ghi cùng lúc thì chỉ 1 đơn thành công, không có deadlock", async () => {
  for (let round = 0; round < 10; round += 1) {
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () => lockAndBook("2027-01-10", "2027-01-15")),
    );
    const errors = results.filter(({ status }) => status === "rejected");
    assert.equal(errors.length, 9);
    assert.ok(errors.every(({ reason }) => isOverlapError(reason)));
    assert.equal(await prisma.datPhong.count(), 1);
    await prisma.datPhong.deleteMany();
  }
});

test("database chặn đơn trùng ngày kể cả khi code quên khoá phòng", async () => {
  await book("2027-01-10", "2027-01-15");
  await assert.rejects(book("2027-01-14", "2027-01-16"), isOverlapError);
});

test("khoá phòng trả sức chứa và giá, bỏ qua phòng không tồn tại", async () => {
  const { id, khach, giaTien } = room;
  assert.deepEqual(await lockRooms(prisma, [id, 2147483647]), [{ id, khach, giaTien }]);
});

test("đến đúng ngày khách trước đi, hoặc đặt phòng khác, thì không trùng", async () => {
  const otherRoom = await createRoomRow(host.id, location.id);
  await book("2027-01-10", "2027-01-15");
  await book("2027-01-15", "2027-01-18");
  await book("2027-01-05", "2027-01-10");
  await book("2027-01-10", "2027-01-15", { maPhong: otherRoom.id });
  assert.equal(await prisma.datPhong.count(), 4);
});

test("sửa đơn giữ nguyên ngày không tự trùng với chính nó", async () => {
  const { id } = await book("2027-01-10", "2027-01-15");
  await book("2027-01-15", "2027-01-18");
  const { ngayDen, ngayDi } = await prisma.datPhong.update({
    where: { id },
    data: { ngayDen: toDate("2027-01-10"), ngayDi: toDate("2027-01-15"), soLuongKhach: 3 },
  });
  assert.deepEqual([ngayDen, ngayDi], [toDate("2027-01-10"), toDate("2027-01-15")]);
  await assert.rejects(
    prisma.datPhong.update({ where: { id }, data: { ngayDi: toDate("2027-01-16") } }),
    isOverlapError,
  );
});

test("lỗi của ràng buộc CHECK không bị coi là trùng lịch", async () => {
  const isCheckError = (err) => err.code === "P2039" && !isOverlapError(err);
  await assert.rejects(book("2027-01-15", "2027-01-10"), isCheckError);
  await assert.rejects(book("2027-01-10", "2027-01-10"), isCheckError);
  await assert.rejects(book("2027-01-10", "2027-01-15", { soLuongKhach: 0 }), isCheckError);
  await assert.rejects(comment(0), isCheckError);
  await assert.rejects(comment(6), isCheckError);
});

test("mỗi người chỉ có một bình luận cho mỗi phòng, kể cả khi ghi cùng lúc", async () => {
  const results = await Promise.allSettled([comment(5), comment(4)]);
  const errors = results.filter(({ status }) => status === "rejected");
  assert.deepEqual(errors.map(({ reason }) => reason.code), ["P2002"]);
});

test("không xoá được dữ liệu đang được dùng", async () => {
  await book("2027-01-10", "2027-01-15");
  const isInUse = { code: "P2003" };
  await assert.rejects(prisma.phong.delete({ where: { id: room.id } }), isInUse);
  await assert.rejects(prisma.viTri.delete({ where: { id: location.id } }), isInUse);
  await assert.rejects(prisma.nguoiDung.delete({ where: { id: host.id } }), isInUse);
  await assert.rejects(prisma.nguoiDung.delete({ where: { id: guest.id } }), isInUse);
});
