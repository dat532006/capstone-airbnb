import { useSubmit } from "../hooks/useSubmit.js";
import { Modal } from "./Modal.jsx";
import { FormError } from "./Status.jsx";

// children là hàm nhận lỗi của từng ô và trả về các ô nhập. Lưu xong thì trang gọi tự đóng.
export function FormDialog({ title, submitLabel, onSubmit, onClose, extra, children }) {
  const { error, errors, submitting, submit } = useSubmit(onSubmit);
  return (
    <Modal labelledBy="form-dialog-title" onClose={onClose}>
      <h2 id="form-dialog-title">{title}</h2>
      {extra}
      <form className="card-form__fields" onSubmit={submit}>
        {children(errors)}
        <FormError error={error} />
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? "Đang lưu..." : submitLabel}
        </button>
      </form>
    </Modal>
  );
}
