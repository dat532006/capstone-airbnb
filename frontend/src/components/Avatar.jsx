import { toImageUrl } from "../api/client.js";

// Chưa có ảnh thì hiện chữ cái đầu của tên gọi, là từ cuối trong tên tiếng Việt.
export function Avatar({ user, size = 32 }) {
  const initial = user.name.split(/\s+/).at(-1).charAt(0).toUpperCase();
  return (
    <span className="avatar" style={{ "--size": `${size}px` }} aria-hidden="true">
      {user.avatar ? <img src={toImageUrl(user.avatar)} alt="" /> : initial}
    </span>
  );
}
