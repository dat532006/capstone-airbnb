import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { api } from "../api/client.js";
import { useAuth } from "../auth/auth-context.js";
import { Field } from "../components/Field.jsx";
import { ProfileFields } from "../components/ProfileFields.jsx";
import { FormError, SlowServerHint } from "../components/Status.jsx";
import { readProfileForm } from "../utils/forms.js";

export function SignupPage() {
  const { signin } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // API đăng ký không trả token, nên phải gọi thêm API đăng nhập.
  const signinAfterSignup = async ({ email, password }) => {
    try {
      await signin(email, password);
    } catch {
      // Tài khoản đã được tạo, gửi lại form này sẽ bị báo trùng email.
      const notice = "Đã tạo tài khoản. Hãy đăng nhập để tiếp tục.";
      navigate("/dang-nhap", { replace: true, state: { from: state?.from, notice, email } });
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = readProfileForm(event.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      await api.post("/auth/signup", form);
    } catch (err) {
      setError(err);
      setSubmitting(false);
      return;
    }
    await signinAfterSignup(form);
  };

  const errors = error?.fields ?? {};
  return (
    <form className="card-form" onSubmit={submit}>
      <title>Đăng ký | Capstone Airbnb</title>
      <h1>Tạo tài khoản</h1>
      <ProfileFields errors={errors} />
      <Field
        label="Mật khẩu (ít nhất 6 ký tự)"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={6}
        error={errors.password}
      />
      <FormError error={error} />
      <button type="submit" className="button button--primary" disabled={submitting}>
        {submitting ? "Đang tạo tài khoản..." : "Đăng ký"}
      </button>
      {submitting && <SlowServerHint />}
      <p className="card-form__switch">
        Đã có tài khoản?{" "}
        <Link to="/dang-nhap" state={{ from: state?.from }}>
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
