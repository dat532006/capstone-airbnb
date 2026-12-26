import { useState } from "react";

// Dùng chung cho mọi form: khoá nút khi đang gửi và giữ lỗi để hiển thị.
// action nhận phần tử form, báo lỗi bằng cách ném ApiError.
export function useSubmit(action) {
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    // React bỏ currentTarget sau khi hàm này chờ xong, nên phải lấy ra trước.
    const form = event.currentTarget;
    setSubmitting(true);
    setError(null);
    try {
      await action(form);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    error,
    errors: error?.fields ?? {},
    submitting,
    submit,
    clearError: () => setError(null),
  };
}
