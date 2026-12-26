import { getSession } from "./session.js";

const API_ORIGIN = (import.meta.env.VITE_API_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");

// Ảnh lưu trên máy có dạng /images/..., ảnh trên Cloudinary là địa chỉ đầy đủ.
export const toImageUrl = (path) => (path.startsWith("/") ? API_ORIGIN + path : path);

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    // { tenTruong: "thông báo đầu tiên của trường đó" }
    this.fields = Object.fromEntries(
      errors.map(({ field, message: text }) => [field, text]).reverse(),
    );
  }
}

let handleSessionExpired = () => {};
export const onSessionExpired = (handler) => {
  handleSessionExpired = handler;
};

const send = async (method, path, { body, signal, token }) => {
  const isForm = body instanceof FormData;
  try {
    return await fetch(`${API_ORIGIN}/api${path}`, {
      method,
      signal,
      headers: {
        ...(token && { token }),
        ...(body && !isForm && { "Content-Type": "application/json" }),
      },
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new ApiError(0, "Không kết nối được máy chủ. Hãy thử lại sau ít phút.");
  }
};

const request = async (method, path, { body, signal } = {}) => {
  const token = getSession()?.token;
  const response = await send(method, path, { body, signal, token });
  const payload = await response.json().catch(() => null);
  if (signal?.aborted) throw signal.reason;
  if (response.ok && payload) return payload.content;

  // Bỏ qua nếu token đã đổi trong lúc chờ, ví dụ vừa đăng nhập lại.
  if (response.status === 401 && token && token === getSession()?.token) handleSessionExpired();
  const message = payload?.message ?? "Máy chủ trả về dữ liệu không hợp lệ";
  throw new ApiError(response.status, message, payload?.errors);
};

export const api = {
  get: (path, options) => request("GET", path, options),
  post: (path, body) => request("POST", path, { body }),
  put: (path, body) => request("PUT", path, { body }),
  delete: (path) => request("DELETE", path),
};
