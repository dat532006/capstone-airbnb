import { useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../auth/auth-context.js";
import { AvatarPicker } from "../components/AvatarPicker.jsx";
import { ProfileFields } from "../components/ProfileFields.jsx";
import { FormError } from "../components/Status.jsx";
import { readProfileForm } from "../utils/forms.js";

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = readProfileForm(event.currentTarget);
    setSubmitting(true);
    setError(null);
    setSaved(false);
    try {
      setUser(await api.put(`/users/${user.id}`, form));
      setSaved(true);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card-form">
      <title>Hồ sơ của tôi | Capstone Airbnb</title>
      <h1>Hồ sơ của tôi</h1>
      <p className="hint">Mọi người chỉ thấy tên và ảnh của bạn.</p>
      <AvatarPicker user={user} onChange={setUser} />
      <form className="card-form__fields" onSubmit={submit} onChange={() => setSaved(false)}>
        <ProfileFields user={user} errors={error?.fields ?? {}} />
        <FormError error={error} />
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
        <output className="form-saved">{saved && "Đã lưu thay đổi"}</output>
      </form>
    </section>
  );
}
