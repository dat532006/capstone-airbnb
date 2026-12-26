import { useSubmit } from "../hooks/useSubmit.js";
import { readForm } from "../utils/forms.js";
import { Field } from "./Field.jsx";
import { FormError } from "./Status.jsx";

const STARS = [5, 4, 3, 2, 1].map((value) => ({ value, label: `${value} sao` }));

export function CommentForm({ comment, submitLabel, onSubmit, onCancel }) {
  const { error, errors, submitting, submit } = useSubmit((form) => {
    const { noiDung, saoBinhLuan } = readForm(form);
    return onSubmit({ noiDung, saoBinhLuan: Number(saoBinhLuan) });
  });

  return (
    <form className="comment-form" onSubmit={submit}>
      <Field
        label="Đánh giá"
        name="saoBinhLuan"
        defaultValue={comment?.saoBinhLuan ?? 5}
        options={STARS}
        error={errors.saoBinhLuan}
      />
      <Field
        label="Bình luận"
        name="noiDung"
        multiline
        rows={3}
        defaultValue={comment?.noiDung}
        required
        maxLength={1000}
        error={errors.noiDung}
      />
      <FormError error={error} />
      <div className="actions">
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="button" onClick={onCancel}>
            Thôi
          </button>
        )}
      </div>
    </form>
  );
}
