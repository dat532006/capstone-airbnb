import { addDays, countDays, getToday } from "./dates.js";

const MAX_NIGHTS = 30;
const MAX_DAYS_AHEAD = 365;

// Quy tắc ngày đến, ngày đi (BR11). Dùng với superRefine của zod.
export const checkStay = ({ ngayDen, ngayDi }, context) => {
  const today = getToday();
  const addIssue = (field, message) =>
    context.addIssue({ code: "custom", path: [field], message });

  if (ngayDen < today) addIssue("ngayDen", "Ngày đến không được ở quá khứ");
  if (ngayDen > addDays(today, MAX_DAYS_AHEAD)) {
    addIssue("ngayDen", `Chỉ đặt trước tối đa ${MAX_DAYS_AHEAD} ngày`);
  }
  if (ngayDi <= ngayDen) addIssue("ngayDi", "Ngày đi phải sau ngày đến");
  if (countDays(ngayDen, ngayDi) > MAX_NIGHTS) {
    addIssue("ngayDi", `Mỗi đơn tối đa ${MAX_NIGHTS} đêm`);
  }
};
