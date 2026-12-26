import jwt from "jsonwebtoken";
import { env } from "./env.js";

const ALGORITHM = "HS256";

export const signToken = (id) =>
  jwt.sign({ id }, env.JWT_SECRET, { algorithm: ALGORITHM, expiresIn: env.JWT_EXPIRES_IN });

// Trả về id người dùng, hoặc null nếu token sai hay hết hạn.
export const verifyToken = (token) => {
  try {
    const { id } = jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITHM] });
    return Number.isInteger(id) ? id : null;
  } catch {
    return null;
  }
};
