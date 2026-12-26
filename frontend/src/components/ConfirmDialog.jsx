import { useState } from "react";
import { Modal } from "./Modal.jsx";
import { FormError } from "./Status.jsx";

// onConfirm lỗi thì hộp thoại vẫn mở và hiện lỗi. Thành công thì trang gọi tự đóng.
export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onClose }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const confirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  return (
    <Modal labelledBy="confirm-title" onClose={onClose}>
      <h2 id="confirm-title">{title}</h2>
      <p>{description}</p>
      <FormError error={error} />
      <div className="modal__actions">
        <button type="button" className="button" onClick={onClose}>
          Đóng
        </button>
        <button
          type="button"
          className="button button--danger"
          disabled={submitting}
          onClick={confirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
