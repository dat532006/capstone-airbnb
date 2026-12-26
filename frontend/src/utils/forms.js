import { AMENITIES } from "./amenities.js";

const GENDER_VALUES = { true: true, false: false };

export const readForm = (form) => Object.fromEntries(new FormData(form));

// Ô bỏ trống được gửi là null, trừ các ô bắt buộc mà trình duyệt đã chặn từ trước.
export const readProfileForm = (form) => {
  const { gender, phone, birthday, ...rest } = readForm(form);
  return {
    ...rest,
    phone: phone || null,
    birthday: birthday || null,
    gender: GENDER_VALUES[gender] ?? null,
  };
};

const ROOM_NUMBERS = ["khach", "phongNgu", "giuong", "phongTam", "giaTien", "maViTri"];

export const readRoomForm = (form) => {
  const values = readForm(form);
  const toEntries = (names, convert) => names.map((name) => [name, convert(values[name])]);
  return {
    tenPhong: values.tenPhong,
    moTa: values.moTa || null,
    ...Object.fromEntries(toEntries(ROOM_NUMBERS, Number)),
    // Ô không được đánh dấu thì không có trong FormData.
    ...Object.fromEntries(toEntries(AMENITIES.map(({ name }) => name), Boolean)),
  };
};
