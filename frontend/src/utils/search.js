const PAGE_SIZE = 12;

const pick = (params, names) =>
  names.flatMap((name) => (params.get(name) ? [[name, params.get(name)]] : []));

// Chọn API theo điều kiện trên URL (mục 3 của docs/05-frontend.md).
export const toSearchPath = (params) => {
  const build = (path, names) =>
    `/phong-thue/${path}?${new URLSearchParams([...pick(params, names), ["pageSize", PAGE_SIZE]])}`;

  if (params.get("ngayDen") && params.get("ngayDi")) {
    const names = ["ngayDen", "ngayDi", "maViTri", "soLuongKhach", "pageIndex"];
    return build("tim-phong-trong", names);
  }
  if (params.get("maViTri")) return build("lay-phong-theo-vi-tri", ["maViTri"]);
  return build("phan-trang-tim-kiem", ["keyword", "pageIndex"]);
};

// API tìm theo vị trí trả cả danh sách, không chia trang.
export const toPage = (result) =>
  Array.isArray(result)
    ? { pageIndex: 1, pageSize: result.length, totalRow: result.length, data: result }
    : result;
