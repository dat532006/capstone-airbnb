const EXCLUSION_VIOLATION = "23P01";

// Prisma gộp nhiều lỗi vào mã P2039, kể cả lỗi của CHECK, nên phải đọc mã của PostgreSQL.
export const isOverlapError = (err) =>
  err.meta?.driverAdapterError?.cause?.originalCode === EXCLUSION_VIOLATION;

// Đổi mã lỗi của Prisma thành lỗi trả cho client. Mã không khai báo thì giữ nguyên lỗi gốc.
export const mapDatabaseErrors = async (query, errorsByCode) => {
  try {
    return await query;
  } catch (err) {
    throw errorsByCode[err.code] ?? err;
  }
};
