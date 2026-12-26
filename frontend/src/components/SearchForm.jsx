import { useState } from "react";
import { useNavigate } from "react-router";
import { addDays, getToday } from "../utils/dates.js";
import { checkStay, MAX_DAYS_AHEAD, readStay, toQuery } from "../utils/stay.js";
import { Field } from "./Field.jsx";

// Trang tìm phòng dùng key theo URL, nên form luôn khớp với kết quả đang xem.
export function SearchForm({ locations, params = new URLSearchParams() }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(() => ({
    maViTri: params.get("maViTri") ?? "",
    ...readStay(params),
  }));
  const { maViTri, ngayDen, ngayDi, soLuongKhach } = values;
  const hasStay = Boolean(ngayDen && ngayDi);
  const errors = checkStay(values);

  const change = ({ target }) => setValues({ ...values, [target.name]: target.value });

  const submit = (event) => {
    event.preventDefault();
    if (Object.keys(errors).length > 0) return;
    // API chỉ lọc theo số khách khi có ngày.
    navigate(`/tim-phong${toQuery({ ...values, soLuongKhach: hasStay ? soLuongKhach : "" })}`);
  };

  const today = getToday();
  const locationOptions = [
    { value: "", label: "Mọi nơi" },
    ...locations.map((item) => ({ value: item.id, label: `${item.tenViTri}, ${item.tinhThanh}` })),
  ];
  return (
    <form className="search-form" onSubmit={submit} aria-label="Tìm phòng trống">
      <Field
        label="Vị trí"
        name="maViTri"
        value={maViTri}
        onChange={change}
        options={locationOptions}
      />
      <Field
        label="Ngày đến"
        name="ngayDen"
        type="date"
        value={ngayDen}
        onChange={change}
        min={today}
        max={addDays(today, MAX_DAYS_AHEAD)}
        required={Boolean(ngayDi)}
        error={errors.ngayDen}
      />
      <Field
        label="Ngày đi"
        name="ngayDi"
        type="date"
        value={ngayDi}
        onChange={change}
        min={addDays(ngayDen || today, 1)}
        required={Boolean(ngayDen)}
        error={errors.ngayDi}
      />
      <Field
        label="Số khách"
        name="soLuongKhach"
        type="number"
        value={soLuongKhach}
        onChange={change}
        min={1}
        max={50}
        disabled={!hasStay}
        placeholder={hasStay ? "1" : "Chọn ngày trước"}
      />
      <button type="submit" className="button button--primary">
        Tìm phòng
      </button>
    </form>
  );
}
