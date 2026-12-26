import { z } from "zod";
import { checkStay } from "../../common/stay.js";
import {
  bodyIdField,
  booleanField,
  dayField,
  idText,
  integerField,
  MAX_INT,
  optionalText,
  paginationSchema,
  requiredText,
} from "../../common/validators.js";

export const roomSchema = z.object({
  tenPhong: requiredText("Tên phòng", 255),
  khach: integerField("Số khách", 1, 50),
  phongNgu: integerField("Số phòng ngủ", 0, 50),
  giuong: integerField("Số giường", 1, 50),
  phongTam: integerField("Số phòng tắm", 0, 50),
  moTa: optionalText("Mô tả", 2000),
  giaTien: integerField("Giá tiền", 1, MAX_INT),
  mayGiat: booleanField("Máy giặt"),
  banLa: booleanField("Bàn là"),
  tivi: booleanField("Tivi"),
  dieuHoa: booleanField("Điều hoà"),
  wifi: booleanField("Wifi"),
  bep: booleanField("Bếp"),
  doXe: booleanField("Đỗ xe"),
  hoBoi: booleanField("Hồ bơi"),
  banUi: booleanField("Bàn ủi"),
  maViTri: bodyIdField("Mã vị trí"),
});

export const roomIdSchema = z.object({ maPhong: idText("Mã phòng") });

export const availableRoomsSchema = paginationSchema
  .extend({
    ngayDen: dayField("Ngày đến"),
    ngayDi: dayField("Ngày đi"),
    maViTri: idText("Mã vị trí").optional(),
    soLuongKhach: idText("Số lượng khách").default(1),
  })
  .superRefine(checkStay);
