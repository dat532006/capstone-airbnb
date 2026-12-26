// Ngày luôn là chuỗi YYYY-MM-DD, so sánh trực tiếp dạng chuỗi.
// Không đổi sang giờ của máy, vì máy ở múi giờ khác sẽ hiển thị lệch một ngày.
const DAY_MS = 24 * 60 * 60 * 1000;
const TIME_ZONE = "Asia/Ho_Chi_Minh";

const toTime = (day) => Date.parse(`${day}T00:00:00Z`);

// Hôm nay theo giờ Việt Nam, giống cách server tính.
export const getToday = (now = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: TIME_ZONE }).format(now);

export const isDay = (text) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text ?? "")) return false;
  const time = toTime(text);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
};

export const addDays = (day, count) =>
  new Date(toTime(day) + count * DAY_MS).toISOString().slice(0, 10);

export const countNights = (from, to) => (toTime(to) - toTime(from)) / DAY_MS;

// Server trả ngày đặt phòng dạng 2027-01-10T00:00:00.000Z, chỉ phần ngày có ý nghĩa.
export const toDay = (dateTime) => dateTime.slice(0, 10);

export const formatDay = (day) => toDay(day).split("-").reverse().join("/");

// Dùng cho thời điểm thật, ví dụ lúc viết bình luận.
export const formatMoment = (dateTime) => formatDay(getToday(new Date(dateTime)));
