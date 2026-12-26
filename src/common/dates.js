const DAY_MS = 24 * 60 * 60 * 1000;

const vietnamDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });

// Ngày hôm nay ở Việt Nam, vì server deploy chạy giờ UTC.
// Trả về nửa đêm UTC, cùng dạng với các cột DATE do Prisma đọc ra.
export const getToday = (now = new Date()) => new Date(vietnamDay.format(now));

export const addDays = (date, days) => new Date(date.getTime() + days * DAY_MS);

export const countDays = (from, to) => (to - from) / DAY_MS;
