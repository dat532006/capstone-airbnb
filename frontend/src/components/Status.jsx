// Server miễn phí ngủ khi không ai dùng. CSS chỉ hiện dòng này sau vài giây chờ.
export function SlowServerHint() {
  return <p className="slow-hint">Máy chủ đang khởi động, có thể mất khoảng 1 phút.</p>;
}

export function Spinner() {
  return (
    <output className="status">
      <span className="spinner" aria-hidden="true" />
      <span className="visually-hidden">Đang tải</span>
      <SlowServerHint />
    </output>
  );
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="status" role="alert">
      <p>{message}</p>
      <button type="button" className="button" onClick={onRetry}>
        Thử lại
      </button>
    </div>
  );
}

// Lỗi không thuộc ô nhập nào. Lỗi từng ô đã hiện ngay dưới ô đó.
export function FormError({ error }) {
  if (!error || Object.keys(error.fields ?? {}).length > 0) return null;
  return (
    <p className="form-error" role="alert">
      {error.message}
    </p>
  );
}
