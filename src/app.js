import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./common/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.js";
import { authRouter } from "./modules/auth/auth.router.js";
import { commentsRouter } from "./modules/binh-luan/binh-luan.router.js";
import { bookingsRouter } from "./modules/dat-phong/dat-phong.router.js";
import { roomsRouter } from "./modules/phong-thue/phong-thue.router.js";
import { usersRouter } from "./modules/users/users.router.js";
import { locationsRouter } from "./modules/vi-tri/vi-tri.router.js";
import { swaggerRouter } from "./swagger/swagger.router.js";

export const app = express();

// Front End chạy ở origin khác vẫn phải hiển thị được ảnh bằng thẻ <img>.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());
app.use(express.json({ limit: "100kb" }));

if (env.IMAGE_STORAGE === "local") {
  app.use("/images", express.static(env.UPLOAD_DIR, { index: false }));
}

app.use("/swagger", swaggerRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/vi-tri", locationsRouter);
app.use("/api/phong-thue", roomsRouter);
app.use("/api/dat-phong", bookingsRouter);
app.use("/api/binh-luan", commentsRouter);

app.use(notFoundHandler);
app.use(errorHandler);
