import { Router } from "express";
import { idSchema, searchPageSchema } from "../../common/validators.js";
import { requireAdmin, requireAuth } from "../../middlewares/require-auth.js";
import { uploadImage } from "../../middlewares/upload-image.js";
import { validate } from "../../middlewares/validate.js";
import * as locationsController from "./vi-tri.controller.js";
import { locationIdSchema, locationSchema } from "./vi-tri.schema.js";

const adminOnly = [requireAuth, requireAdmin];

export const locationsRouter = Router();

locationsRouter.get("/", locationsController.list);
// Phải đứng trước /:id.
locationsRouter.get(
  "/phan-trang-tim-kiem",
  validate({ query: searchPageSchema }),
  locationsController.searchPage,
);
locationsRouter.get("/:id", validate({ params: idSchema }), locationsController.getById);
locationsRouter.post(
  "/",
  adminOnly,
  validate({ body: locationSchema }),
  locationsController.create,
);
locationsRouter.post(
  "/upload-hinh-vitri",
  adminOnly,
  validate({ query: locationIdSchema }),
  uploadImage,
  locationsController.uploadImage,
);
locationsRouter.put(
  "/:id",
  adminOnly,
  validate({ params: idSchema, body: locationSchema }),
  locationsController.update,
);
locationsRouter.delete(
  "/:id",
  adminOnly,
  validate({ params: idSchema }),
  locationsController.remove,
);
