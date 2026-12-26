import { Router } from "express";
import { idSchema, searchPageSchema } from "../../common/validators.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { uploadImage } from "../../middlewares/upload-image.js";
import { validate } from "../../middlewares/validate.js";
import { locationIdSchema } from "../vi-tri/vi-tri.schema.js";
import * as roomsController from "./phong-thue.controller.js";
import { availableRoomsSchema, roomIdSchema, roomSchema } from "./phong-thue.schema.js";

export const roomsRouter = Router();

roomsRouter.get("/", roomsController.list);
// Các đường dẫn cố định phải đứng trước /:id.
roomsRouter.get(
  "/lay-phong-theo-vi-tri",
  validate({ query: locationIdSchema }),
  roomsController.listByLocation,
);
roomsRouter.get(
  "/phan-trang-tim-kiem",
  validate({ query: searchPageSchema }),
  roomsController.searchPage,
);
roomsRouter.get(
  "/tim-phong-trong",
  validate({ query: availableRoomsSchema }),
  roomsController.listAvailable,
);
roomsRouter.get(
  "/:id/lich-da-dat",
  validate({ params: idSchema }),
  roomsController.listBookedRanges,
);
roomsRouter.get("/:id", validate({ params: idSchema }), roomsController.getById);
roomsRouter.post("/", requireAuth, validate({ body: roomSchema }), roomsController.create);
roomsRouter.post(
  "/upload-hinh-phong",
  requireAuth,
  validate({ query: roomIdSchema }),
  uploadImage,
  roomsController.uploadImage,
);
roomsRouter.put(
  "/:id",
  requireAuth,
  validate({ params: idSchema, body: roomSchema }),
  roomsController.update,
);
roomsRouter.delete("/:id", requireAuth, validate({ params: idSchema }), roomsController.remove);
