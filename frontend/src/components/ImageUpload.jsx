import { useState } from "react";
import { api } from "../api/client.js";
import { ACCEPTED_TYPES, checkImage, toImageForm } from "../utils/image-file.js";

// Chọn ảnh xong là lưu ngay, tách khỏi nút Lưu của form bên cạnh.
export function ImageUpload({ path, label, onUploaded }) {
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    const problem = checkImage(file);
    setError(problem);
    if (problem) return;

    setUploading(true);
    try {
      onUploaded(await api.post(path, toImageForm(file)));
    } catch (err) {
      setError(err.fields.formFile ?? err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="button" aria-disabled={uploading}>
        {uploading ? "Đang tải lên..." : label}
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
      <p className="hint image-upload__hint">JPG, PNG hoặc WEBP, tối đa 5MB</p>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
