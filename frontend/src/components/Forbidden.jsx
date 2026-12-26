import { Link } from "react-router";

export function Forbidden() {
  return (
    <div className="status">
      <title>Không có quyền | Capstone Airbnb</title>
      <h1>Bạn không có quyền xem trang này</h1>
      <Link to="/" className="button button--primary">
        Về trang chủ
      </Link>
    </div>
  );
}
