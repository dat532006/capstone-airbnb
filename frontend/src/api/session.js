// Swagger không có API "tôi là ai", nên phải lưu id cùng token để đọc lại hồ sơ.
export const SESSION_KEY = "session";

export const getSession = () => {
  try {
    const { token, userId } = JSON.parse(localStorage.getItem(SESSION_KEY));
    return token && userId ? { token, userId } : null;
  } catch {
    // Chưa đăng nhập, hoặc dữ liệu đã bị sửa tay.
    return null;
  }
};

export const saveSession = (token, userId) =>
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, userId }));

export const clearSession = () => localStorage.removeItem(SESSION_KEY);
