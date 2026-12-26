import { addDays, getToday } from "../common/dates.js";

// Tính lúc server khởi động, để bấm "Try it out" không gửi một ngày đã qua.
const dayText = (offset) => addDays(getToday(), offset).toISOString().slice(0, 10);
const FROM = dayText(30);
const TO = dayText(33);

const text = (example) => ({ type: "string", example });
const integer = (example) => ({ type: "integer", example });
const flag = (example) => ({ type: "boolean", example });
const nullable = (schema) => ({ ...schema, type: [schema.type, "null"] });
const dateTime = (example) => ({ type: "string", format: "date-time", example });
const day = (example) => ({ type: "string", format: "date", example });
const image = { type: ["string", "null"], example: null };

export const refTo = (name) => ({ $ref: `#/components/schemas/${name}` });
export const arrayOf = (name) => ({ type: "array", items: refTo(name) });
const object = (properties, required) => ({ type: "object", properties, ...(required && { required }) });

const PROFILE = {
  name: text("Nguyễn An"),
  email: text("an.moi@example.com"),
  phone: nullable(text("0901234567")),
  birthday: nullable(day("2000-05-20")),
  gender: { type: ["boolean", "null"], example: true, description: "true là nam, false là nữ" },
};
const ROLE = { type: "string", enum: ["USER", "ADMIN"], example: "USER" };
const PASSWORD = { type: "string", minLength: 6, example: "MatKhau123" };

const LOCATION = {
  tenViTri: text("Quận 1"),
  tinhThanh: text("Hồ Chí Minh"),
  quocGia: text("Việt Nam"),
};

const ROOM = {
  tenPhong: text("Căn hộ ven sông"),
  khach: { ...integer(4), minimum: 1, maximum: 50 },
  phongNgu: { ...integer(2), minimum: 0, maximum: 50 },
  giuong: { ...integer(2), minimum: 1, maximum: 50 },
  phongTam: { ...integer(1), minimum: 0, maximum: 50 },
  moTa: nullable(text("Gần chợ Bến Thành")),
  giaTien: { ...integer(850000), minimum: 1, description: "VND mỗi đêm" },
  mayGiat: flag(true),
  banLa: flag(true),
  tivi: flag(true),
  dieuHoa: flag(true),
  wifi: flag(true),
  bep: flag(true),
  doXe: flag(false),
  hoBoi: flag(false),
  banUi: flag(true),
  maViTri: integer(1),
};
const ROOM_REQUIRED = ["tenPhong", "khach", "phongNgu", "giuong", "phongTam", "giaTien", "maViTri"];

const COMMENT = {
  noiDung: { ...text("Phòng sạch"), maxLength: 1000 },
  saoBinhLuan: { ...integer(5), minimum: 1, maximum: 5 },
};

const bodySchemas = {
  DangKy: object({ ...PROFILE, password: PASSWORD }, ["name", "email", "password"]),
  DangNhap: object(
    { email: text("an@example.com"), password: text("MatKhauMau123") },
    ["email", "password"],
  ),
  TaoNguoiDung: object({ ...PROFILE, password: PASSWORD, role: ROLE }, [
    "name",
    "email",
    "password",
  ]),
  SuaNguoiDung: object({ ...PROFILE, role: ROLE }, ["name", "email"]),
  NhapViTri: object(LOCATION, Object.keys(LOCATION)),
  NhapPhong: object(ROOM, ROOM_REQUIRED),
  NhapDatPhong: object(
    { maPhong: integer(1), ngayDen: day(FROM), ngayDi: day(TO), soLuongKhach: integer(1) },
    ["maPhong", "ngayDen", "ngayDi", "soLuongKhach"],
  ),
  TaoBinhLuan: object({ maPhong: integer(1), ...COMMENT }, ["maPhong", ...Object.keys(COMMENT)]),
  SuaBinhLuan: object(COMMENT, Object.keys(COMMENT)),
  FileAnh: object({ formFile: { type: "string", format: "binary" } }, ["formFile"]),
};

const resultSchemas = {
  NguoiDung: object({ id: integer(1), ...PROFILE, role: ROLE, avatar: image }),
  NguoiDungTomTat: object({ id: integer(1), name: text("Nguyễn An"), avatar: image }),
  KetQuaDangNhap: object({ user: refTo("NguoiDung"), token: text("eyJhbGciOi...") }),
  ViTri: object({ id: integer(1), ...LOCATION, hinhAnh: image }),
  Phong: object({
    id: integer(10),
    ...ROOM,
    hinhAnh: image,
    viTri: object({ id: integer(1), tenViTri: LOCATION.tenViTri, tinhThanh: LOCATION.tinhThanh }),
    nguoiTao: refTo("NguoiDungTomTat"),
  }),
  KhoangNgay: object({
    ngayDen: dateTime(`${FROM}T00:00:00.000Z`),
    ngayDi: dateTime(`${TO}T00:00:00.000Z`),
  }),
  DatPhong: object({
    id: integer(5),
    maPhong: integer(10),
    maNguoiDung: integer(2),
    ngayDen: dateTime(`${FROM}T00:00:00.000Z`),
    ngayDi: dateTime(`${TO}T00:00:00.000Z`),
    soLuongKhach: integer(2),
    giaTien: { ...integer(850000), description: "Giá một đêm lúc đặt" },
    phong: object({
      id: integer(10),
      tenPhong: ROOM.tenPhong,
      hinhAnh: image,
      khach: integer(4),
    }),
    nguoiDung: refTo("NguoiDungTomTat"),
  }),
  BinhLuan: object({
    id: integer(7),
    maPhong: integer(10),
    ...COMMENT,
    ngayBinhLuan: dateTime("2026-12-26T03:00:00.000Z"),
    nguoiBinhLuan: refTo("NguoiDungTomTat"),
  }),
  DaXoa: object({ id: integer(1) }),
  Loi: object({
    statusCode: integer(400),
    message: text("Dữ liệu không hợp lệ"),
    content: { type: "null" },
    errors: {
      type: "array",
      description: "Chỉ có khi dữ liệu không hợp lệ",
      items: object({ field: text("email"), message: text("Email không đúng định dạng") }),
    },
    dateTime: dateTime("2026-12-27T03:00:00.000Z"),
  }),
};

export const pageOf = (name) =>
  object({
    pageIndex: integer(1),
    pageSize: integer(10),
    totalRow: integer(1),
    data: arrayOf(name),
  });

export const schemas = { ...bodySchemas, ...resultSchemas };
export const EXAMPLE_STAY = { from: FROM, to: TO };
