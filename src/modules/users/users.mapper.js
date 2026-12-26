// Liệt kê từng trường được trả về, để mật khẩu không bao giờ lọt ra ngoài.
export const toUserResponse = ({ id, name, email, phone, birthday, gender, role, avatar }) => ({
  id,
  name,
  email,
  phone,
  birthday: birthday && birthday.toISOString().slice(0, 10),
  gender,
  role,
  avatar,
});
