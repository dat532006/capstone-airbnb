import { Link, useLocation } from "react-router";
import { useAuth } from "../auth/auth-context.js";
import { Field } from "../components/Field.jsx";
import { FormError, SlowServerHint } from "../components/Status.jsx";
import { useSubmit } from "../hooks/useSubmit.js";
import { readForm } from "../utils/forms.js";

export function SigninPage() {
  const { signin } = useAuth();
  const { state } = useLocation();
  const { error, errors, submitting, submit } = useSubmit((form) => {
    const { email, password } = readForm(form);
    return signin(email, password);
  });

  return (
    <form className="card-form" onSubmit={submit}>
      <title>Đăng nhập | Capstone Airbnb</title>
      <h1>Đăng nhập</h1>
      {state?.notice && !error && <p className="form-notice">{state.notice}</p>}
      <Field
        label="Email"
        name="email"
        type="email"
        defaultValue={state?.email}
        autoComplete="email"
        required
        error={errors.email}
      />
      <Field
        label="Mật khẩu"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
      />
      <FormError error={error} />
      <button type="submit" className="button button--primary" disabled={submitting}>
        {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
      {submitting && <SlowServerHint />}
      <p className="card-form__switch">
        Chưa có tài khoản?{" "}
        <Link to="/dang-ky" state={{ from: state?.from }}>
          Đăng ký
        </Link>
      </p>
    </form>
  );
}
