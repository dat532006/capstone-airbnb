import bcrypt from "bcryptjs";

const HASH_ROUNDS = 10;
// Email không tồn tại vẫn so với hash này, để thời gian trả lời không lộ email nào đã đăng ký.
const DUMMY_HASH = bcrypt.hashSync("khong-dung-de-dang-nhap", HASH_ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, HASH_ROUNDS);

export const isPasswordCorrect = async (password, hash) => {
  const isMatched = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  // Mật khẩu dài hơn 72 byte bị bcrypt cắt bớt nên có thể khớp nhầm.
  return Boolean(hash) && isMatched && !bcrypt.truncates(password);
};
