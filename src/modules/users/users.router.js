import { Router } from "express";
import { isAdmin } from "../../common/permissions.js";
import { idSchema, searchPageSchema } from "../../common/validators.js";
import { requireAdmin, requireAuth } from "../../middlewares/require-auth.js";
import { uploadImage } from "../../middlewares/upload-image.js";
import { validate } from "../../middlewares/validate.js";
import * as usersController from "./users.controller.js";
import {
  adminProfileSchema,
  createUserSchema,
  nameParamsSchema,
  profileSchema,
} from "./users.schema.js";

const validateAsUser = validate({ body: profileSchema });
const validateAsAdmin = validate({ body: adminProfileSchema });

// role do USER gửi bị bỏ qua, nên cũng không được báo lỗi khi giá trị sai.
const validateProfile = (req, res, next) =>
  (isAdmin(res.locals.user) ? validateAsAdmin : validateAsUser)(req, res, next);

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get("/", requireAdmin, usersController.list);
usersRouter.post("/", requireAdmin, validate({ body: createUserSchema }), usersController.create);
usersRouter.post("/upload-avatar", uploadImage, usersController.uploadAvatar);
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
