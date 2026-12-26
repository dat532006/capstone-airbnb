import { useSearchParams } from "react-router";
import { toPage } from "../utils/search.js";
import { DataTable } from "./DataTable.jsx";
import { Pagination } from "./Pagination.jsx";
import { FetchView } from "./Status.jsx";

function ListSearch({ label }) {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("keyword") ?? "";

  const search = (event) => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("keyword").trim();
    setParams(text ? { keyword: text } : {});
  };

  return (
    <search>
      <form className="list-search" onSubmit={search}>
        <input
          key={keyword}
          type="search"
          name="keyword"
          defaultValue={keyword}
          placeholder={label}
          aria-label={label}
          maxLength={255}
        />
        <button type="submit" className="button">
          Tìm
        </button>
      </form>
    </search>
  );
}

// Khung chung của các trang danh sách. request là kết quả của useFetch hoặc usePagedList.
export function ListPage({ title, notice, action, searchLabel, request, columns, empty }) {
  return (
    <section className="list-page">
      <title>{`${title} | Capstone Airbnb`}</title>
      <div className="section-title">
        <h1>{title}</h1>
        {action}
      </div>
      {notice && <p className="form-notice">{notice}</p>}
      {searchLabel && <ListSearch label={searchLabel} />}
      <FetchView request={request}>
        {(result) => {
          const { data, ...paging } = toPage(result);
          return (
            <>
              {data.length > 0 ? (
                <DataTable columns={columns} rows={data} />
              ) : (
                <p className="status">{empty}</p>
              )}
              <Pagination {...paging} />
            </>
          );
        }}
      </FetchView>
    </section>
  );
}
