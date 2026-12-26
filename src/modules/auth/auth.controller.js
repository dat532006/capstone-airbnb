import { sendSuccess } from "../../common/response.js";
import * as usersService from "../users/users.service.js";
import * as authService from "./auth.service.js";

export const signup = async (req, res) => {
  const user = await usersService.createUser(res.locals.body);
  sendSuccess(res, 201, "Đăng ký thành công", user);
};

export const signin = async (req, res) => {
  const session = await authService.signin(res.locals.body);
  sendSuccess(res, 200, "Đăng nhập thành công", session);
};
