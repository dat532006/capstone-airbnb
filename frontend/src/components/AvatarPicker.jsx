import { useState } from "react";
import { api } from "../api/client.js";
import { ACCEPTED_TYPES, checkImage } from "../utils/image-file.js";
import { Avatar } from "./Avatar.jsx";

// Chọn ảnh xong là lưu ngay, tách khỏi nút Lưu của form hồ sơ.
export function AvatarPicker({ user, onChange }) {
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    const problem = checkImage(file);
    setError(problem);
    if (problem) return;

    const form = new FormData();
    form.append("formFile", file);
    setUploading(true);
    try {
      onChange(await api.post("/users/upload-avatar", form));
    } catch (err) {
      setError(err.fields.formFile ?? err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="avatar-picker">
      <Avatar user={user} size={80} />
      <div>
        <label className="button" aria-disabled={uploading}>
          {uploading ? "Đang tải lên..." : "Đổi ảnh đại diện"}
          <input
            type="file"
            className="visually-hidden"
            accept={ACCEPTED_TYPES}
            disabled={uploading}
            onChange={(event) => {
              const [file] = event.target.files;
              if (file) upload(file);
              // Cho phép chọn lại đúng file vừa chọn.
              event.target.value = "";
            }}
          />
        </label>
        <p className="hint">JPG, PNG hoặc WEBP, tối đa 5MB</p>
        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
