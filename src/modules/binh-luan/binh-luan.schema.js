import { z } from "zod";
import { bodyIdField, integerField, requiredText } from "../../common/validators.js";

export const updateCommentSchema = z.object({
  noiDung: requiredText("Nội dung", 1000),
  saoBinhLuan: integerField("Số sao", 1, 5),
});

export const createCommentSchema = updateCommentSchema.extend({ maPhong: bodyIdField("Mã phòng") });
