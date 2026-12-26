import { Link, useLocation, useSearchParams } from "react-router";

export function Pagination({ pageIndex, pageSize, totalRow }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const lastPage = Math.ceil(totalRow / pageSize);
  if (lastPage <= 1 && pageIndex === 1) return null;

  const linkTo = (page, label) => {
    const query = new URLSearchParams(params);
    query.set("pageIndex", page);
    return (
      <Link to={`${pathname}?${query}`} className="button">
        {label}
      </Link>
    );
  };
  return (
    <nav className="pagination" aria-label="Trang">
      {pageIndex > 1 && linkTo(Math.min(pageIndex - 1, lastPage || 1), "Trang trước")}
      <span>
        Trang {pageIndex} / {Math.max(lastPage, 1)}
      </span>
      {pageIndex < lastPage && linkTo(pageIndex + 1, "Trang sau")}
    </nav>
  );
}
