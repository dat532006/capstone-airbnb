import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { paths } from "./paths.js";
import { schemas } from "./schemas.js";

export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Capstone Airbnb API",
    version: "1.0.0",
    description:
      "Đăng nhập bằng `POST /auth/signin`, chép `content.token` rồi dán vào nút **Authorize**.",
  },
  servers: [{ url: "/api" }],
  components: {
    schemas,
    securitySchemes: { token: { type: "apiKey", in: "header", name: "token" } },
  },
  paths,
};

export const swaggerRouter = Router();

swaggerRouter.get("/openapi.json", (req, res) => res.json(openapi));
swaggerRouter.use(
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    customSiteTitle: openapi.info.title,
    swaggerOptions: { persistAuthorization: true },
  }),
);
