import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { signupSchema } from "../users/users.schema.js";
import * as authController from "./auth.controller.js";
import { signinSchema } from "./auth.schema.js";

export const authRouter = Router();

authRouter.post("/signup", validate({ body: signupSchema }), authController.signup);
authRouter.post("/signin", validate({ body: signinSchema }), authController.signin);
