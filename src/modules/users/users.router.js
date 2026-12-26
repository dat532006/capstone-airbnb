import { Router } from "express";
import { idSchema, searchPageSchema } from "../../common/validators.js";
import { requireAdmin, requireAuth } from "../../middlewares/require-auth.js";
import { validate } from "../../middlewares/validate.js";
import * as usersController from "./users.controller.js";
import { createUserSchema, nameParamsSchema, validateProfile } from "./users.schema.js";

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get("/", requireAdmin, usersController.list);
usersRouter.post("/", requireAdmin, validate({ body: createUserSchema }), usersController.create);
usersRouter.delete("/", requireAdmin, validate({ query: idSchema }), usersController.remove);
// Phải đứng trước /:id.
usersRouter.get(
  "/phan-trang-tim-kiem",
  requireAdmin,
  validate({ query: searchPageSchema }),
  usersController.searchPage,
);
usersRouter.get(
  "/search/:tenNguoiDung",
  requireAdmin,
  validate({ params: nameParamsSchema }),
  usersController.searchByName,
);
usersRouter.get("/:id", validate({ params: idSchema }), usersController.getById);
usersRouter.put("/:id", validate({ params: idSchema }), validateProfile, usersController.update);
