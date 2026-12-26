import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <div className="status">
      <title>Không tìm thấy trang | Capstone Airbnb</title>
      <h1>Không tìm thấy trang</h1>
      <p>Đường dẫn này không tồn tại hoặc đã được đổi.</p>
      <Link to="/" className="button button--primary">
        Về trang chủ
      </Link>
    </div>
  );
}
