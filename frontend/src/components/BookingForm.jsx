import { useState } from "react";
import { addDays, countNights, getToday } from "../utils/dates.js";
import { formatMoney } from "../utils/money.js";
import { checkStay, MAX_DAYS_AHEAD } from "../utils/stay.js";
import { Field } from "./Field.jsx";
import { FormError } from "./Status.jsx";

// Dùng cho cả đặt phòng lẫn sửa đơn. price là giá một đêm áp dụng cho đơn này.
// onSubmit nhận { ngayDen, ngayDi, soLuongKhach } và báo lỗi bằng cách ném ApiError.
export function BookingForm(props) {
  const { initial, price, maxGuests, bookedRanges, submitLabel, onSubmit } = props;
  const [values, setValues] = useState({
    ngayDen: initial.ngayDen,
    ngayDi: initial.ngayDi,
    soLuongKhach: String(initial.soLuongKhach || 1),
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const stayErrors = checkStay(values, bookedRanges);
  const errors = { ...error?.fields, ...stayErrors };
  const isStayValid = Object.keys(stayErrors).length === 0;
  const { ngayDen, ngayDi, soLuongKhach } = values;
  const nights = ngayDen && ngayDi && isStayValid ? countNights(ngayDen, ngayDi) : 0;

  const change = ({ target }) => {
    setValues({ ...values, [target.name]: target.value });
    setError(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!isStayValid) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ ...values, soLuongKhach: Number(soLuongKhach) });
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  const today = getToday();
  return (
    <form className="booking-form" onSubmit={submit}>
      <Field
        label="Ngày đến"
        name="ngayDen"
        type="date"
        value={ngayDen}
        onChange={change}
        min={today}
        max={addDays(today, MAX_DAYS_AHEAD)}
        required
        error={errors.ngayDen}
      />
      <Field
        label="Ngày đi"
        name="ngayDi"
        type="date"
        value={ngayDi}
        onChange={change}
        min={addDays(ngayDen || today, 1)}
        required
        error={errors.ngayDi}
      />
      <Field
        label={`Số khách (tối đa ${maxGuests})`}
        name="soLuongKhach"
        type="number"
        value={soLuongKhach}
        onChange={change}
        min={1}
        max={maxGuests}
        required
        error={errors.soLuongKhach}
      />
      {nights > 0 && (
        <p className="booking-form__total">
          {formatMoney(price)} x {nights} đêm <strong>{formatMoney(price * nights)}</strong>
        </p>
      )}
      <FormError error={error} />
      <button type="submit" className="button button--primary" disabled={submitting}>
        {submitting ? "Đang gửi..." : submitLabel}
      </button>
    </form>
  );
}
