import bcrypt from "bcryptjs";

const HASH_ROUNDS = 10;

export const hashPassword = (password) => bcrypt.hash(password, HASH_ROUNDS);
