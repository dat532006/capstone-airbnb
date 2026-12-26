import { useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../auth/auth-context.js";
import { Avatar } from "../components/Avatar.jsx";
import { ImageUpload } from "../components/ImageUpload.jsx";
import { ProfileFields } from "../components/ProfileFields.jsx";
import { FormError } from "../components/Status.jsx";
import { useSubmit } from "../hooks/useSubmit.js";
import { readProfileForm } from "../utils/forms.js";

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const { error, errors, submitting, submit } = useSubmit(async (form) => {
    setUser(await api.put(`/users/${user.id}`, readProfileForm(form)));
    setSaved(true);
  });

  return (
    <section className="card-form">
      <title>Hồ sơ của tôi | Capstone Airbnb</title>
      <h1>Hồ sơ của tôi</h1>
      <p className="hint">Mọi người chỉ thấy tên và ảnh của bạn.</p>
      <div className="avatar-picker">
        <Avatar user={user} size={80} />
        <ImageUpload path="/users/upload-avatar" label="Đổi ảnh đại diện" onUploaded={setUser} />
      </div>
      <form className="card-form__fields" onSubmit={submit} onChange={() => setSaved(false)}>
        <ProfileFields user={user} errors={errors} />
        <FormError error={error} />
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
        <output className="form-saved">{saved && !error && "Đã lưu thay đổi"}</output>
      </form>
    </section>
  );
}
