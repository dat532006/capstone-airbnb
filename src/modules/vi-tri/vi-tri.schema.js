import { z } from "zod";
import { idText, requiredText } from "../../common/validators.js";

export const locationSchema = z.object({
  tenViTri: requiredText("Tên vị trí", 255),
  tinhThanh: requiredText("Tỉnh thành", 255),
  quocGia: requiredText("Quốc gia", 255),
});

export const locationIdSchema = z.object({ maViTri: idText("Mã vị trí") });
