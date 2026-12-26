import { useFetch } from "../hooks/useFetch.js";
import { useSubmit } from "../hooks/useSubmit.js";
import { AMENITIES } from "../utils/amenities.js";
import { readRoomForm } from "../utils/forms.js";
import { Field } from "./Field.jsx";
import { FetchView, FormError } from "./Status.jsx";

const NUMBERS = [
  { name: "khach", label: "Số khách tối đa", min: 1, max: 50 },
  { name: "phongNgu", label: "Phòng ngủ", min: 0, max: 50 },
  { name: "giuong", label: "Giường", min: 1, max: 50 },
  { name: "phongTam", label: "Phòng tắm", min: 0, max: 50 },
];

function RoomFields({ room, locations, errors }) {
  const locationOptions = [
    { value: "", label: "Chọn vị trí" },
    ...locations.map(({ id, tenViTri, tinhThanh }) => ({
      value: id,
      label: `${tenViTri}, ${tinhThanh}`,
    })),
  ];
  return (
    <>
      <Field
        label="Tên phòng"
        name="tenPhong"
        defaultValue={room.tenPhong}
        required
        maxLength={255}
        error={errors.tenPhong}
      />
      <Field
        label="Vị trí"
        name="maViTri"
        defaultValue={room.maViTri ?? ""}
        options={locationOptions}
        required
        error={errors.maViTri}
      />
      <Field
        label="Giá mỗi đêm (đồng)"
        name="giaTien"
        type="number"
        defaultValue={room.giaTien}
        min={1}
        max={2147483647}
        required
        error={errors.giaTien}
      />
      <div className="field-row">
        {NUMBERS.map(({ name, ...props }) => (
          <Field
            key={name}
            name={name}
            type="number"
            defaultValue={room[name] ?? 1}
            required
            error={errors[name]}
            {...props}
          />
        ))}
      </div>
      <Field
        label="Mô tả (không bắt buộc)"
        name="moTa"
        multiline
        rows={5}
        defaultValue={room.moTa ?? ""}
        maxLength={2000}
        error={errors.moTa}
      />
      <fieldset className="checkbox-group">
        <legend>Tiện nghi</legend>
        {AMENITIES.map(({ name, label }) => (
          <label key={name}>
            <input type="checkbox" name={name} defaultChecked={room[name]} />
            {label}
          </label>
        ))}
      </fieldset>
    </>
  );
}

// onSubmit nhận dữ liệu phòng và phần tử form, để trang đăng phòng đọc thêm file ảnh.
export function RoomForm({ room = {}, submitLabel, onSubmit, onChange, children }) {
  const locations = useFetch("/vi-tri");
  const { error, errors, submitting, submit } = useSubmit((form) =>
    onSubmit(readRoomForm(form), form),
  );
  return (
    <FetchView request={locations}>
      {(items) => (
        <form className="card-form__fields" onSubmit={submit} onChange={onChange}>
          <RoomFields room={room} locations={items} errors={errors} />
          {children}
          <FormError error={error} />
          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? "Đang lưu..." : submitLabel}
          </button>
        </form>
      )}
    </FetchView>
  );
}
