import { getToday } from "../utils/dates.js";
import { Field } from "./Field.jsx";

const GENDERS = [
  { value: "", label: "Không chọn" },
  { value: "true", label: "Nam" },
  { value: "false", label: "Nữ" },
];

// Các ô chung của form đăng ký và form hồ sơ.
export function ProfileFields({ user = {}, errors }) {
  return (
    <>
      <Field
        label="Họ tên"
        name="name"
        defaultValue={user.name}
        autoComplete="name"
        required
        maxLength={255}
        error={errors.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        defaultValue={user.email}
        autoComplete="email"
        required
        maxLength={255}
        error={errors.email}
      />
      <Field
        label="Số điện thoại (không bắt buộc)"
        name="phone"
        type="tel"
        defaultValue={user.phone ?? ""}
        autoComplete="tel"
        error={errors.phone}
      />
      <div className="field-row">
        <Field
          label="Ngày sinh"
          name="birthday"
          type="date"
          defaultValue={user.birthday ?? ""}
          autoComplete="bday"
          min="1900-01-01"
          max={getToday()}
          error={errors.birthday}
        />
        <Field
          label="Giới tính"
          name="gender"
          defaultValue={String(user.gender ?? "")}
          options={GENDERS}
          error={errors.gender}
        />
      </div>
    </>
  );
}
