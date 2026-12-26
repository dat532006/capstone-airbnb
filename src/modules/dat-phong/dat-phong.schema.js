import { z } from "zod";
import { checkStay } from "../../common/stay.js";
import { bodyIdField, dayField, idText, integerField, MAX_INT } from "../../common/validators.js";

export const bookingSchema = z
  .object({
    maPhong: bodyIdField("Mã phòng"),
    ngayDen: dayField("Ngày đến"),
    ngayDi: dayField("Ngày đi"),
    soLuongKhach: integerField("Số lượng khách", 1, MAX_INT),
  })
  .superRefine(checkStay);

export const userIdSchema = z.object({ maNguoiDung: idText("Mã người dùng") });
