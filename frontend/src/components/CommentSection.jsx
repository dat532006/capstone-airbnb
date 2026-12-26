import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { api } from "../api/client.js";
import { useAuth } from "../auth/auth-context.js";
import { useFetch } from "../hooks/useFetch.js";
import { formatMoment, getToday, toDay } from "../utils/dates.js";
import { Avatar } from "./Avatar.jsx";
import { CommentForm } from "./CommentForm.jsx";
import { ConfirmDialog } from "./ConfirmDialog.jsx";
import { FetchView } from "./Status.jsx";

const formatAverage = (comments) => {
  const total = comments.reduce((sum, { saoBinhLuan }) => sum + saoBinhLuan, 0);
  return (total / comments.length).toLocaleString("vi-VN", { maximumFractionDigits: 1 });
};

function Comment({ comment, onChanged }) {
  const { user } = useAuth();
  const [mode, setMode] = useState("view");
  const { id, nguoiBinhLuan: author, noiDung, saoBinhLuan, ngayBinhLuan } = comment;
  const isAuthor = user?.id === author.id;
  const close = () => setMode("view");

  const update = async (data) => {
    await api.put(`/binh-luan/${id}`, data);
    close();
    onChanged();
  };
  const remove = async () => {
    await api.delete(`/binh-luan/${id}`);
    close();
    onChanged();
  };

  return (
    <li className="comment">
      <Avatar user={author} size={40} />
      <div className="comment__body">
        <p>
          <strong>{author.name}</strong>{" "}
          <span className="hint">
            {saoBinhLuan} sao, {formatMoment(ngayBinhLuan)}
          </span>
        </p>
        {mode === "edit" ? (
          <CommentForm comment={comment} submitLabel="Lưu" onSubmit={update} onCancel={close} />
        ) : (
          <p className="long-text">{noiDung}</p>
        )}
        {mode !== "edit" && (isAuthor || user?.role === "ADMIN") && (
          <div className="actions">
            {isAuthor && (
              <button type="button" className="link-button" onClick={() => setMode("edit")}>
                Sửa
              </button>
            )}
            <button type="button" className="link-button" onClick={() => setMode("remove")}>
              Xoá
            </button>
          </div>
        )}
      </div>
      {mode === "remove" && (
        <ConfirmDialog
          title="Xoá bình luận?"
          description="Không thể khôi phục bình luận sau khi xoá."
          confirmLabel="Xoá bình luận"
          onConfirm={remove}
          onClose={close}
        />
      )}
    </li>
  );
}

export function CommentSection({ room }) {
  const { user } = useAuth();
  const { hash } = useLocation();
  const ref = useRef(null);
  const comments = useFetch(`/binh-luan/lay-binh-luan-theo-phong/${room.id}`);
  const bookings = useFetch(user && `/dat-phong/lay-theo-nguoi-dung/${user.id}`);

  // Mở từ nút Viết bình luận ở trang chuyến đi.
  useEffect(() => {
    if (hash === "#binh-luan") ref.current.scrollIntoView();
  }, [hash]);

  const hasStayed = bookings.data?.some(
    ({ maPhong, ngayDi }) => maPhong === room.id && toDay(ngayDi) <= getToday(),
  );
  const isHost = user?.id === room.nguoiTao.id;

  const create = async (data) => {
    await api.post("/binh-luan", { maPhong: room.id, ...data });
    comments.reload();
  };

  return (
    <section id="binh-luan" className="comments" ref={ref}>
      <h2>Bình luận</h2>
      <FetchView request={comments}>
        {(items) => {
          const hasCommented = items.some(({ nguoiBinhLuan }) => nguoiBinhLuan.id === user?.id);
          return (
            <>
              <p>
                {items.length > 0
                  ? `${formatAverage(items)} trên 5 sao, ${items.length} bình luận`
                  : "Chưa có bình luận nào."}
              </p>
              {hasStayed && !isHost && !hasCommented && (
                <CommentForm submitLabel="Gửi bình luận" onSubmit={create} />
              )}
              <ul className="comment-list">
                {items.map((comment) => (
                  <Comment key={comment.id} comment={comment} onChanged={comments.reload} />
                ))}
              </ul>
            </>
          );
        }}
      </FetchView>
    </section>
  );
}
