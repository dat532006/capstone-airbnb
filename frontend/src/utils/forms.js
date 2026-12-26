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
