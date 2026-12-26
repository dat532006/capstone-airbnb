import { useSubmit } from "../hooks/useSubmit.js";
import { Modal } from "./Modal.jsx";
import { FormError } from "./Status.jsx";

// onConfirm lỗi thì hộp thoại vẫn mở và hiện lỗi. Thành công thì trang gọi tự đóng.
export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onClose }) {
  const { error, submitting, submit } = useSubmit(onConfirm);
  return (
    <Modal labelledBy="confirm-title" onClose={onClose}>
      <h2 id="confirm-title">{title}</h2>
      <p className="long-text">{description}</p>
      <FormError error={error} />
      <div className="modal__actions">
        <button type="button" className="button" onClick={onClose}>
          Đóng
        </button>
        <button
          type="button"
          className="button button--danger"
          disabled={submitting}
          onClick={submit}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
