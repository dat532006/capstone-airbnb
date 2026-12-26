import { Router } from "express";
import { idSchema } from "../../common/validators.js";
import { requireAdmin, requireAuth } from "../../middlewares/require-auth.js";
import { validate } from "../../middlewares/validate.js";
import { roomIdSchema } from "../phong-thue/phong-thue.schema.js";
import * as bookingsController from "./dat-phong.controller.js";
import { bookingSchema, userIdSchema } from "./dat-phong.schema.js";

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);

bookingsRouter.get("/", requireAdmin, bookingsController.list);
bookingsRouter.get(
  "/lay-theo-nguoi-dung/:maNguoiDung",
  validate({ params: userIdSchema }),
  bookingsController.listByUser,
);
bookingsRouter.get(
  "/lay-theo-phong/:maPhong",
  validate({ params: roomIdSchema }),
  bookingsController.listByRoom,
);
bookingsRouter.get("/:id", validate({ params: idSchema }), bookingsController.getById);
bookingsRouter.post("/", validate({ body: bookingSchema }), bookingsController.create);
bookingsRouter.put(
  "/:id",
  validate({ params: idSchema, body: bookingSchema }),
  bookingsController.update,
);
bookingsRouter.delete("/:id", validate({ params: idSchema }), bookingsController.remove);
