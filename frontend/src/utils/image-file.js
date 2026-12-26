const MAX_SIZE = 5 * 1024 * 1024;

export const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp";

export const toImageForm = (file) => {
  const form = new FormData();
  form.append("formFile", file);
  return form;
};

// Trả về thông báo lỗi, hoặc null nếu dùng được. Server vẫn kiểm tra lại nội dung file.
export const checkImage = (file) => {
  if (!ACCEPTED_TYPES.split(",").includes(file.type)) return "Chỉ nhận ảnh JPG, PNG hoặc WEBP";
  if (file.size > MAX_SIZE) return "Ảnh tối đa 5MB";
  return null;
};
