import { useState } from "react";
import { Field } from "./Field.jsx";
import { FormError } from "./Status.jsx";

const STARS = [5, 4, 3, 2, 1].map((value) => ({ value, label: `${value} sao` }));

export function CommentForm({ comment, submitLabel, onSubmit, onCancel }) {
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        noiDung: form.get("noiDung"),
        saoBinhLuan: Number(form.get("saoBinhLuan")),
      });
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  const errors = error?.fields ?? {};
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
