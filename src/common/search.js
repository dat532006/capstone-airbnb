import { Prisma } from "@prisma/client";
import { toPage, toSkipTake } from "./pagination.js";
import { prisma } from "./prisma.js";

// Tìm không phân biệt hoa thường và dấu, trả id của một trang và tổng số dòng khớp.
// Prisma không hỗ trợ unaccent nên phải viết SQL. table và text là Prisma.sql cố định trong code.
// Dùng strpos thay cho ILIKE để % và _ được tìm như chữ thường. Từ khoá rỗng khớp mọi dòng.
export const searchIds = async ({ table, text }, keyword, { skip = 0, take = null } = {}) => {
  const isMatched = Prisma.sql`strpos(lower(unaccent(${text})), lower(unaccent(${keyword}))) > 0`;
  const [rows, [{ total }]] = await Promise.all([
    prisma.$queryRaw`SELECT id FROM ${table} WHERE ${isMatched} ORDER BY id DESC LIMIT ${take} OFFSET ${skip}`,
    prisma.$queryRaw`SELECT COUNT(*)::int AS total FROM ${table} WHERE ${isMatched}`,
  ]);
  return { ids: rows.map(({ id }) => id), total };
};

// findRows nhận điều kiện where và trả về các dòng đầy đủ, mới nhất trước.
export const searchPage = async (source, { keyword, ...query }, findRows) => {
  const { ids, total } = await searchIds(source, keyword, toSkipTake(query));
  return toPage(await findRows({ id: { in: ids } }), total, query);
};
