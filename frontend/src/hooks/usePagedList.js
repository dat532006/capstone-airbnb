import { useSearchParams } from "react-router";
import { useFetch } from "./useFetch.js";

const PAGE_SIZE = 10;

// Trang và từ khoá nằm trên URL, nên tải lại trang vẫn giữ nguyên chỗ đang xem.
export function usePagedList(path) {
  const [params] = useSearchParams();
  const query = new URLSearchParams({ pageSize: PAGE_SIZE });
  for (const name of ["pageIndex", "keyword"]) {
    if (params.get(name)) query.set(name, params.get(name));
  }
  return useFetch(`${path}/phan-trang-tim-kiem?${query}`);
}
