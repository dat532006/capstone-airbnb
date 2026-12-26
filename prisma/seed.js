// Tạo tài khoản admin và dữ liệu mẫu. Chạy lại nhiều lần không sinh dữ liệu trùng.
import { z } from "zod";
import { addDays, getToday } from "../src/common/dates.js";
import { hashPassword } from "../src/common/password.js";
import { prisma } from "../src/common/prisma.js";
import { emailField, newPasswordField } from "../src/common/validators.js";
import { bookings, locations, rooms, users } from "./seed-data.js";

const SAMPLE_PASSWORD = "MatKhauMau123";

const adminSchema = z.object({ ADMIN_EMAIL: emailField, ADMIN_PASSWORD: newPasswordField });

const readAdminAccount = () => {
  const { success, data, error } = adminSchema.safeParse(process.env);
  if (success) return { email: data.ADMIN_EMAIL, password: data.ADMIN_PASSWORD };
  const reasons = error.issues.map(({ path, message }) => `- ${path[0]}: ${message}`);
  throw new Error(`Chưa tạo được tài khoản admin. Hãy xem lại .env:\n${reasons.join("\n")}`);
};

const seedAdmin = async ({ email, password }) => {
  const existing = await prisma.nguoiDung.findUnique({ where: { email } });
  if (existing) {
    const admin = await prisma.nguoiDung.findFirst({ where: { role: "ADMIN" } });
    if (admin) return false;
    throw new Error("Chưa có admin nào, mà ADMIN_EMAIL lại là email của một tài khoản thường. Hãy đổi ADMIN_EMAIL.");
  }
  await prisma.nguoiDung.create({
    data: { name: "Quản trị viên", email, password: await hashPassword(password), role: "ADMIN" },
  });
  return true;
};

const createAll = async (model, rows) => {
  const created = [];
  for (const data of rows) created.push(await model.create({ data }));
  return created;
};

const seedBookings = async (tx, userRows, roomRows) => {
  const today = getToday();
  for (const { user, room, from, to, guests, review } of bookings) {
    const { id: maPhong, giaTien } = roomRows[room];
    const maNguoiDung = userRows[user].id;
    const ngayDi = addDays(today, to);
    await tx.datPhong.create({
      data: {
        maPhong,
        maNguoiDung,
        ngayDen: addDays(today, from),
        ngayDi,
        soLuongKhach: guests,
        giaTien,
      },
    });
    if (!review) continue;
    await tx.binhLuan.create({
      data: {
        maPhong,
        maNguoiBinhLuan: maNguoiDung,
        ngayBinhLuan: addDays(ngayDi, 1),
        noiDung: review.noiDung,
        saoBinhLuan: review.sao,
      },
    });
  }
};

const seedSamples = async () => {
  const existing = await prisma.nguoiDung.findFirst({
    where: { email: { in: users.map(({ email }) => email) } },
  });
  if (existing) return false;

  const password = await hashPassword(SAMPLE_PASSWORD);
  await prisma.$transaction(async (tx) => {
    const userRows = await createAll(
      tx.nguoiDung,
      users.map((user) => ({ ...user, password })),
    );
    const locationRows = await createAll(tx.viTri, locations);
    const roomRows = await createAll(
      tx.phong,
      rooms.map(({ location, owner, ...room }) => ({
        ...room,
        maViTri: locationRows[location].id,
        maNguoiTao: userRows[owner].id,
      })),
    );
    await seedBookings(tx, userRows, roomRows);
  });
  return true;
};

try {
  const hasNewAdmin = await seedAdmin(readAdminAccount());
  console.log(hasNewAdmin ? "Đã tạo tài khoản admin." : "Tài khoản admin đã có, giữ nguyên.");
  const hasNewSamples = await seedSamples();
  console.log(hasNewSamples ? "Đã tạo dữ liệu mẫu." : "Dữ liệu mẫu đã có, không ghi thêm.");
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
