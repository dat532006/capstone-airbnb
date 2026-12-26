import { addDays, countNights, formatDay, getToday, isDay, toDay } from "./dates.js";

export const MAX_NIGHTS = 30;
export const MAX_DAYS_AHEAD = 365;

// Báo sớm các quy tắc của server (BR11, BR13). Ô còn trống thì chưa báo gì.
// Trả về { ngayDen, ngayDi }, chỉ có trường nào đang sai.
export const checkStay = ({ ngayDen, ngayDi }, bookedRanges = []) => {
  const today = getToday();
  if (ngayDen && ngayDen < today) return { ngayDen: "Ngày đến không được ở quá khứ" };
  if (ngayDen && ngayDen > addDays(today, MAX_DAYS_AHEAD)) {
    return { ngayDen: `Chỉ đặt trước tối đa ${MAX_DAYS_AHEAD} ngày` };
  }
  if (!ngayDen || !ngayDi) return {};
  if (ngayDi <= ngayDen) return { ngayDi: "Ngày đi phải sau ngày đến" };
  if (countNights(ngayDen, ngayDi) > MAX_NIGHTS) {
    return { ngayDi: `Mỗi đơn tối đa ${MAX_NIGHTS} đêm` };
  }
  // Ngày từ server có kèm giờ, phải cắt bớt thì so sánh chuỗi mới đúng.
  const overlap = bookedRanges.find(
    (range) => toDay(range.ngayDen) < ngayDi && toDay(range.ngayDi) > ngayDen,
  );
  if (overlap) {
    const range = `${formatDay(overlap.ngayDen)} đến ${formatDay(overlap.ngayDi)}`;
    return { ngayDen: `Phòng đã có người đặt từ ${range}` };
  }
  return {};
};

// Đọc ngày và số khách trên URL. Giá trị hỏng thì coi như chưa chọn.
export const readStay = (params) => {
  const readDay = (name) => (isDay(params.get(name)) ? params.get(name) : "");
  const guests = params.get("soLuongKhach") ?? "";
  return {
    ngayDen: readDay("ngayDen"),
    ngayDi: readDay("ngayDi"),
    soLuongKhach: /^[1-9]\d{0,2}$/.test(guests) ? guests : "",
  };
};

// Bỏ các giá trị trống để URL gọn.
export const toQuery = (values) => {
  const entries = Object.entries(values).filter(([, value]) => value);
  return entries.length > 0 ? `?${new URLSearchParams(entries)}` : "";
};
