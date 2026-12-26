import { Router } from "express";
import { idSchema } from "../../common/validators.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { validate } from "../../middlewares/validate.js";
import { roomIdSchema } from "../phong-thue/phong-thue.schema.js";
import * as commentsController from "./binh-luan.controller.js";
import { createCommentSchema, updateCommentSchema } from "./binh-luan.schema.js";

export const commentsRouter = Router();

commentsRouter.get("/", commentsController.list);
commentsRouter.get(
  "/lay-binh-luan-theo-phong/:maPhong",
  validate({ params: roomIdSchema }),
  commentsController.listByRoom,
);
commentsRouter.post(
  "/",
  requireAuth,
  validate({ body: createCommentSchema }),
  commentsController.create,
);
commentsRouter.put(
  "/:id",
  requireAuth,
  validate({ params: idSchema, body: updateCommentSchema }),
  commentsController.update,
);
commentsRouter.delete(
  "/:id",
  requireAuth,
  validate({ params: idSchema }),
  commentsController.remove,
);
