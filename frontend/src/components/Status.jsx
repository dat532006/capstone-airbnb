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
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Thử lại
        </button>
      )}
    </div>
  );
}

// Nhận kết quả của useFetch. children là hàm nhận dữ liệu, chỉ chạy khi đã có dữ liệu.
export function FetchView({ request: { data, error, reload }, children }) {
  if (error) {
    const isServerDown = error.status === 0 || error.status >= 500;
    const [message = error.message] = Object.values(error.fields);
    return <ErrorMessage message={message} onRetry={isServerDown ? reload : undefined} />;
  }
  return data ? children(data) : <Spinner />;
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
