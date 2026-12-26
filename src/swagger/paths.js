import { operation, pathParam, queryParam } from "./operation.js";
import { arrayOf, EXAMPLE_STAY, pageOf, refTo } from "./schemas.js";

const AUTH = "Auth";
const USERS = "NguoiDung";
const LOCATIONS = "ViTri";
const ROOMS = "PhongThue";
const BOOKINGS = "DatPhong";
const COMMENTS = "BinhLuan";

const ID = [pathParam("id")];
const PAGING = [
  queryParam("pageIndex", { default: 1 }),
  queryParam("pageSize", { default: 10, maximum: 50 }),
];
const SEARCH = [...PAGING, queryParam("keyword", { type: "string", minimum: undefined })];
const NOT_FOUND = { 404: undefined };
const OWNED = { 403: undefined, 404: undefined };
const ADMIN = { 403: undefined };

const IMAGE_NOTE = "Ảnh JPG, PNG hoặc WEBP, tối đa 5MB, gửi ở trường `formFile`.";
const IGNORE_IMAGE = "`id` và `hinhAnh` nếu gửi sẽ bị bỏ qua. Đổi ảnh bằng API upload.";
const BOOKING_NOTE =
  "Tối đa 30 đêm, đặt trước tối đa 365 ngày. `id`, `maNguoiDung` và `giaTien` nếu gửi sẽ bị bỏ qua.";
const stayParam = (name, example) =>
  queryParam(name, { type: "string", format: "date", minimum: undefined, required: true, example });

const auth = {
  "/auth/signup": {
    post: operation(AUTH, "Đăng ký", {
      note: "`id` và `role` nếu gửi sẽ bị bỏ qua.",
      body: "DangKy",
      status: 201,
      returns: refTo("NguoiDung"),
      errors: { 409: "Email đã tồn tại" },
    }),
  },
  "/auth/signin": {
    post: operation(AUTH, "Đăng nhập", {
      note: "Chép `content.token` vào nút **Authorize** để gọi các API cần đăng nhập.",
      body: "DangNhap",
      returns: refTo("KetQuaDangNhap"),
      errors: { 401: "Email hoặc mật khẩu không đúng" },
    }),
  },
};

const users = {
  "/users": {
    get: operation(USERS, "Danh sách người dùng", {
      access: "Admin",
      returns: arrayOf("NguoiDung"),
      errors: ADMIN,
    }),
    post: operation(USERS, "Tạo người dùng", {
      access: "Admin",
      note: "`id` nếu gửi sẽ bị bỏ qua.",
      body: "TaoNguoiDung",
      status: 201,
      returns: refTo("NguoiDung"),
      errors: { ...ADMIN, 409: "Email đã tồn tại" },
    }),
    delete: operation(USERS, "Xoá người dùng", {
      access: "Admin",
      parameters: [queryParam("id", { required: true })],
      returns: refTo("DaXoa"),
      errors: { ...OWNED, 409: "Người dùng còn dữ liệu, hoặc admin tự xoá mình" },
    }),
  },
  "/users/phan-trang-tim-kiem": {
    get: operation(USERS, "Tìm người dùng theo họ tên, email", {
      access: "Admin",
      parameters: SEARCH,
      returns: pageOf("NguoiDung"),
      errors: ADMIN,
    }),
  },
  "/users/search/{TenNguoiDung}": {
    get: operation(USERS, "Tìm người dùng theo họ tên", {
      access: "Admin",
      parameters: [pathParam("TenNguoiDung", { type: "string", minimum: undefined })],
      returns: arrayOf("NguoiDung"),
      errors: ADMIN,
    }),
  },
  "/users/upload-avatar": {
    post: operation(USERS, "Đổi avatar của mình", {
      access: "Đăng nhập",
      note: IMAGE_NOTE,
      body: "FileAnh",
      returns: refTo("NguoiDung"),
    }),
  },
  "/users/{id}": {
    get: operation(USERS, "Xem hồ sơ", {
      access: "Chính mình, admin",
      parameters: ID,
      returns: refTo("NguoiDung"),
      errors: OWNED,
    }),
    put: operation(USERS, "Sửa hồ sơ", {
      access: "Chính mình, admin",
      note: "Không đổi được mật khẩu ở đây. `role` chỉ có tác dụng khi admin gửi.",
      parameters: ID,
      body: "SuaNguoiDung",
      returns: refTo("NguoiDung"),
      errors: { ...OWNED, 409: "Email đã tồn tại, hoặc admin tự hạ quyền mình" },
    }),
  },
};

const locations = {
  "/vi-tri": {
    get: operation(LOCATIONS, "Danh sách vị trí", { returns: arrayOf("ViTri") }),
    post: operation(LOCATIONS, "Tạo vị trí", {
      access: "Admin",
      note: IGNORE_IMAGE,
      body: "NhapViTri",
      status: 201,
      returns: refTo("ViTri"),
      errors: ADMIN,
    }),
  },
  "/vi-tri/phan-trang-tim-kiem": {
    get: operation(LOCATIONS, "Tìm vị trí", { parameters: SEARCH, returns: pageOf("ViTri") }),
  },
  "/vi-tri/upload-hinh-vitri": {
    post: operation(LOCATIONS, "Đổi ảnh vị trí", {
      access: "Admin",
      note: IMAGE_NOTE,
      parameters: [queryParam("maViTri", { required: true })],
      body: "FileAnh",
      returns: refTo("ViTri"),
      errors: OWNED,
    }),
  },
  "/vi-tri/{id}": {
    get: operation(LOCATIONS, "Xem vị trí", {
      parameters: ID,
      returns: refTo("ViTri"),
      errors: NOT_FOUND,
    }),
    put: operation(LOCATIONS, "Sửa vị trí", {
      access: "Admin",
      note: IGNORE_IMAGE,
      parameters: ID,
      body: "NhapViTri",
      returns: refTo("ViTri"),
      errors: OWNED,
    }),
    delete: operation(LOCATIONS, "Xoá vị trí", {
      access: "Admin",
      parameters: ID,
      returns: refTo("DaXoa"),
      errors: { ...OWNED, 409: "Vị trí đang có phòng" },
    }),
  },
};

const rooms = {
  "/phong-thue": {
    get: operation(ROOMS, "Danh sách phòng", { returns: arrayOf("Phong") }),
    post: operation(ROOMS, "Đăng phòng", {
      access: "Đăng nhập",
      note: IGNORE_IMAGE,
      body: "NhapPhong",
      status: 201,
      returns: refTo("Phong"),
      errors: { 404: "Không tìm thấy vị trí" },
    }),
  },
  "/phong-thue/lay-phong-theo-vi-tri": {
    get: operation(ROOMS, "Phòng theo vị trí", {
      parameters: [queryParam("maViTri", { required: true })],
      returns: arrayOf("Phong"),
      errors: { 404: "Không tìm thấy vị trí" },
    }),
  },
  "/phong-thue/phan-trang-tim-kiem": {
    get: operation(ROOMS, "Tìm phòng theo tên", { parameters: SEARCH, returns: pageOf("Phong") }),
  },
  "/phong-thue/tim-phong-trong": {
    get: operation(ROOMS, "Tìm phòng trống (API thêm)", {
      parameters: [
        stayParam("ngayDen", EXAMPLE_STAY.from),
        stayParam("ngayDi", EXAMPLE_STAY.to),
        queryParam("maViTri"),
        queryParam("soLuongKhach", { default: 1 }),
        ...PAGING,
      ],
      returns: pageOf("Phong"),
    }),
  },
  "/phong-thue/upload-hinh-phong": {
    post: operation(ROOMS, "Đổi ảnh phòng", {
      access: "Chủ phòng, admin",
      note: IMAGE_NOTE,
      parameters: [queryParam("maPhong", { required: true })],
      body: "FileAnh",
      returns: refTo("Phong"),
      errors: OWNED,
    }),
  },
  "/phong-thue/{id}": {
    get: operation(ROOMS, "Xem phòng", {
      parameters: ID,
      returns: refTo("Phong"),
      errors: NOT_FOUND,
    }),
    put: operation(ROOMS, "Sửa phòng", {
      access: "Chủ phòng, admin",
      note: IGNORE_IMAGE,
      parameters: ID,
      body: "NhapPhong",
      returns: refTo("Phong"),
      errors: OWNED,
    }),
    delete: operation(ROOMS, "Xoá phòng", {
      access: "Chủ phòng, admin",
      parameters: ID,
      returns: refTo("DaXoa"),
      errors: { ...OWNED, 409: "Phòng đã có đơn đặt hoặc bình luận" },
    }),
  },
  "/phong-thue/{id}/lich-da-dat": {
    get: operation(ROOMS, "Các ngày đã có người đặt (API thêm)", {
      parameters: ID,
      returns: arrayOf("KhoangNgay"),
      errors: NOT_FOUND,
    }),
  },
};

const OVERLAP = "Phòng đã có người đặt trong khoảng ngày này";
const STARTED = "Đơn đã tới ngày đến";

const bookings = {
  "/dat-phong": {
    get: operation(BOOKINGS, "Danh sách đơn đặt", {
      access: "Admin",
      returns: arrayOf("DatPhong"),
      errors: ADMIN,
    }),
    post: operation(BOOKINGS, "Đặt phòng", {
      access: "Đăng nhập",
      note: BOOKING_NOTE,
      body: "NhapDatPhong",
      status: 201,
      returns: refTo("DatPhong"),
      errors: { 404: "Không tìm thấy phòng", 409: OVERLAP },
    }),
  },
  "/dat-phong/lay-theo-nguoi-dung/{MaNguoiDung}": {
    get: operation(BOOKINGS, "Đơn đặt theo người dùng", {
      access: "Chính mình, admin",
      parameters: [pathParam("MaNguoiDung")],
      returns: arrayOf("DatPhong"),
      errors: ADMIN,
    }),
  },
  "/dat-phong/lay-theo-phong/{MaPhong}": {
    get: operation(BOOKINGS, "Đơn đặt theo phòng (API thêm)", {
      access: "Chủ phòng, admin",
      parameters: [pathParam("MaPhong")],
      returns: arrayOf("DatPhong"),
      errors: OWNED,
    }),
  },
  "/dat-phong/{id}": {
    get: operation(BOOKINGS, "Xem đơn đặt", {
      access: "Người đặt, chủ phòng, admin",
      parameters: ID,
      returns: refTo("DatPhong"),
      errors: OWNED,
    }),
    put: operation(BOOKINGS, "Sửa đơn đặt", {
      access: "Người đặt, admin",
      note: BOOKING_NOTE,
      parameters: ID,
      body: "NhapDatPhong",
      returns: refTo("DatPhong"),
      errors: { ...OWNED, 409: `${OVERLAP}, hoặc ${STARTED.toLowerCase()}` },
    }),
    delete: operation(BOOKINGS, "Huỷ đơn đặt", {
      access: "Người đặt, chủ phòng, admin",
      parameters: ID,
      returns: refTo("DaXoa"),
      errors: { ...OWNED, 409: `${STARTED} (admin vẫn huỷ được)` },
    }),
  },
};

const comments = {
  "/binh-luan": {
    get: operation(COMMENTS, "Danh sách bình luận", { returns: arrayOf("BinhLuan") }),
    post: operation(COMMENTS, "Bình luận phòng", {
      access: "Đăng nhập, đã ở phòng này",
      note: "`id`, `maNguoiBinhLuan` và `ngayBinhLuan` nếu gửi sẽ bị bỏ qua.",
      body: "TaoBinhLuan",
      status: 201,
      returns: refTo("BinhLuan"),
      errors: {
        403: "Chưa từng ở phòng này, hoặc là chủ phòng",
        404: "Không tìm thấy phòng",
        409: "Đã bình luận phòng này",
      },
    }),
  },
  "/binh-luan/lay-binh-luan-theo-phong/{MaPhong}": {
    get: operation(COMMENTS, "Bình luận theo phòng", {
      parameters: [pathParam("MaPhong")],
      returns: arrayOf("BinhLuan"),
      errors: { 404: "Không tìm thấy phòng" },
    }),
  },
  "/binh-luan/{id}": {
    put: operation(COMMENTS, "Sửa bình luận", {
      access: "Người viết",
      note: "Chỉ sửa `noiDung` và `saoBinhLuan`.",
      parameters: ID,
      body: "SuaBinhLuan",
      returns: refTo("BinhLuan"),
      errors: OWNED,
    }),
    delete: operation(COMMENTS, "Xoá bình luận", {
      access: "Người viết, admin",
      parameters: ID,
      returns: refTo("DaXoa"),
      errors: OWNED,
    }),
  },
};

export const paths = { ...auth, ...users, ...locations, ...rooms, ...bookings, ...comments };
