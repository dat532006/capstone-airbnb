const EXCLUSION_VIOLATION = "23P01";

// Prisma gộp nhiều lỗi vào mã P2039, kể cả lỗi của CHECK, nên phải đọc mã của PostgreSQL.
export const isOverlapError = (err) =>
  err.meta?.driverAdapterError?.cause?.originalCode === EXCLUSION_VIOLATION;
