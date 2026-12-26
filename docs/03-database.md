# 03. Thiết kế database

PostgreSQL 17 và Prisma 7.10.1. Các mã D và BR nằm trong [01-requirements](01-requirements.md).

## 1. Quan hệ

```mermaid
erDiagram
    nguoi_dung ||--o{ phong : "đăng"
    vi_tri ||--o{ phong : "có"
    nguoi_dung ||--o{ dat_phong : "đặt"
    phong ||--o{ dat_phong : "được đặt"
    nguoi_dung ||--o{ binh_luan : "viết"
    phong ||--o{ binh_luan : "có"
```

| Bảng | Model Prisma | Ý nghĩa |
|---|---|---|
| `nguoi_dung` | `NguoiDung` | Người dùng |
| `vi_tri` | `ViTri` | Vị trí |
| `phong` | `Phong` | Phòng cho thuê |
| `dat_phong` | `DatPhong` | Đơn đặt phòng |
| `binh_luan` | `BinhLuan` | Bình luận |

## 2. Khác biệt so với diagram của đề

| Thay đổi | Lý do |
|---|---|
| `binh_luan.ma_cong_viec` thành `ma_phong` | Swagger dùng `maPhong`. Tên cũ có vẻ chép nhầm từ dự án Fiverr |
| `vi_tri.quoc_gia`: int thành varchar | Swagger dùng chuỗi |
| `nguoi_dung.gender`: varchar thành boolean | Swagger dùng boolean |
| `nguoi_dung.birth_day`: varchar thành date | Đúng kiểu dữ liệu, sắp xếp và so sánh được |
| Thêm `phong.ma_nguoi_tao` | Diagram có quan hệ một người dùng nhiều phòng nhưng không thấy cột. Cần cho D3 |
| Thêm `nguoi_dung.avatar` | Cần cho API U8 (D8) |
| `dat_phong.ngay_den`, `ngay_di`: datetime thành date | Đặt theo đêm (D4) |
| Thêm `dat_phong.gia_tien` | Giữ giá lúc đặt (D21) |
| `binh_luan` là UNIQUE theo phòng và người viết | Mỗi người một bình luận cho mỗi phòng (D20) |
| `nguoi_dung.role`: varchar thành enum | Chỉ có `USER` và `ADMIN` |
| `email` là UNIQUE | Đăng nhập bằng email |
| Khoá ngoại dùng `ON DELETE RESTRICT` | Không xoá dữ liệu đang được dùng (D5, D10) |
| Index trên khoá ngoại | Hay lọc theo phòng, vị trí và người dùng |
| 4 ràng buộc ở mục 4 | Giữ dữ liệu đúng kể cả khi code có lỗi |

## 3. Schema Prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}

enum Role {
  USER
  ADMIN

  @@map("role")
}

model NguoiDung {
  id       Int        @id @default(autoincrement())
  name     String     @db.VarChar(255)
  email    String     @unique @db.VarChar(255)
  password String     @map("pass_word") @db.VarChar(255)
  phone    String?    @db.VarChar(20)
  birthday DateTime?  @map("birth_day") @db.Date
  gender   Boolean?
  role     Role       @default(USER)
  avatar   String?    @db.VarChar(500)
  phong    Phong[]
  datPhong DatPhong[]
  binhLuan BinhLuan[]

  @@map("nguoi_dung")
}

model ViTri {
  id        Int     @id @default(autoincrement())
  tenViTri  String  @map("ten_vi_tri") @db.VarChar(255)
  tinhThanh String  @map("tinh_thanh") @db.VarChar(255)
  quocGia   String  @map("quoc_gia") @db.VarChar(255)
  hinhAnh   String? @map("hinh_anh") @db.VarChar(500)
  phong     Phong[]

  @@map("vi_tri")
}

model Phong {
  id         Int        @id @default(autoincrement())
  tenPhong   String     @map("ten_phong") @db.VarChar(255)
  khach      Int
  phongNgu   Int        @map("phong_ngu")
  giuong     Int
  phongTam   Int        @map("phong_tam")
  moTa       String?    @map("mo_ta") @db.VarChar(2000)
  giaTien    Int        @map("gia_tien")
  mayGiat    Boolean    @default(false) @map("may_giat")
  banLa      Boolean    @default(false) @map("ban_la")
  tivi       Boolean    @default(false)
  dieuHoa    Boolean    @default(false) @map("dieu_hoa")
  wifi       Boolean    @default(false)
  bep        Boolean    @default(false)
  doXe       Boolean    @default(false) @map("do_xe")
  hoBoi      Boolean    @default(false) @map("ho_boi")
  banUi      Boolean    @default(false) @map("ban_ui")
  hinhAnh    String?    @map("hinh_anh") @db.VarChar(500)
  maViTri    Int        @map("ma_vi_tri")
  maNguoiTao Int        @map("ma_nguoi_tao")
  viTri      ViTri      @relation(fields: [maViTri], references: [id], onDelete: Restrict)
  nguoiTao   NguoiDung  @relation(fields: [maNguoiTao], references: [id], onDelete: Restrict)
  datPhong   DatPhong[]
  binhLuan   BinhLuan[]

  @@index([maViTri])
  @@index([maNguoiTao])
  @@map("phong")
}

model DatPhong {
  id           Int       @id @default(autoincrement())
  maPhong      Int       @map("ma_phong")
  maNguoiDung  Int       @map("ma_nguoi_dat")
  ngayDen      DateTime  @map("ngay_den") @db.Date
  ngayDi       DateTime  @map("ngay_di") @db.Date
  soLuongKhach Int       @map("so_luong_khach")
  giaTien      Int       @map("gia_tien")
  phong        Phong     @relation(fields: [maPhong], references: [id], onDelete: Restrict)
  nguoiDung    NguoiDung @relation(fields: [maNguoiDung], references: [id], onDelete: Restrict)

  @@index([maPhong])
  @@index([maNguoiDung])
  @@map("dat_phong")
}

model BinhLuan {
  id              Int       @id @default(autoincrement())
  maPhong         Int       @map("ma_phong")
  maNguoiBinhLuan Int       @map("ma_nguoi_binh_luan")
  ngayBinhLuan    DateTime  @default(now()) @map("ngay_binh_luan")
  noiDung         String    @map("noi_dung") @db.VarChar(1000)
  saoBinhLuan     Int       @map("sao_binh_luan")
  phong           Phong     @relation(fields: [maPhong], references: [id], onDelete: Restrict)
  nguoiBinhLuan   NguoiDung @relation(fields: [maNguoiBinhLuan], references: [id], onDelete: Restrict)

  @@unique([maPhong, maNguoiBinhLuan])
  @@index([maNguoiBinhLuan])
  @@map("binh_luan")
}
```

## 4. SQL viết tay trong migration đầu tiên

Prisma không mô tả được các phần này trong schema. Tạo migration bằng `npx prisma migrate dev --name init --create-only`, sau đó thêm vào **cuối** file SQL rồi mới chạy `npx prisma migrate dev`:

```sql
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_ngay_hop_le"
  CHECK ("ngay_di" > "ngay_den");
ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_so_khach_hop_le"
  CHECK ("so_luong_khach" >= 1);
ALTER TABLE "binh_luan" ADD CONSTRAINT "binh_luan_sao_hop_le"
  CHECK ("sao_binh_luan" BETWEEN 1 AND 5);

ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_khong_trung_lich"
  EXCLUDE USING gist ("ma_phong" WITH =, daterange("ngay_den", "ngay_di", '[)') WITH &&);
```

Ràng buộc cuối đọc là: không có hai dòng nào vừa cùng `ma_phong` vừa có khoảng ngày giao nhau. `[)` nghĩa là tính ngày đến, không tính ngày đi, nên khách mới đến đúng ngày khách cũ đi vẫn hợp lệ.

### Vì sao không kiểm tra bằng code

Nếu code tìm đơn trùng trước rồi mới ghi, hai request cùng lúc đều thấy phòng trống và cùng ghi thành công. Database kiểm tra ngay khi ghi nên không có khoảng hở này.

### Vì sao vẫn phải khoá phòng trước khi ghi

Ràng buộc giữ cho dữ liệu luôn đúng, nhưng khi nhiều đơn trùng ngày cùng ghi, các transaction có thể chờ lẫn nhau (deadlock, mã 40P01). PostgreSQL mất khoảng 1 giây để gỡ mỗi lần, và người dùng nhận lỗi 500 thay vì 409.

Vì vậy B2 và B4 chạy trong một transaction, khoá dòng của phòng rồi mới ghi. Các đơn của cùng một phòng lần lượt chờ nhau, đơn của phòng khác không bị ảnh hưởng:

```sql
SELECT id, khach, gia_tien FROM phong WHERE id IN ($1, $2) ORDER BY id FOR NO KEY UPDATE;
```

Khi B4 đổi sang phòng khác thì khoá cả phòng cũ và phòng mới, luôn theo thứ tự id tăng dần. Nếu không, hai người đổi chéo phòng cho nhau đúng cùng lúc vẫn có thể deadlock: thử dồn dập thấy 8 lần trong 225 vòng, còn khi khoá cả hai phòng là 0 lần trong 650 vòng.

Kết quả đo trên máy cá nhân, mỗi vòng gửi các đơn trùng ngày cùng lúc:

| Cách ghi | Số đơn mỗi vòng | Deadlock | Vòng chậm nhất |
|---|---|---|---|
| Không khoá | 10 | 15 lần trong 29 vòng | 5027 ms |
| Có khoá | 10 | 0 lần trong 327 vòng | 79 ms |
| Có khoá | 40 | 0 lần trong 91 vòng | 261 ms |

Giá và sức chứa của phòng cũng được đọc sau khi khoá, nên không bị đổi giữa chừng.

## 5. Xử lý lỗi database

| Mã Prisma | Mã PostgreSQL | Ở đâu | Kết quả |
|---|---|---|---|
| `P2002` | 23505 | A1, U2, U6 | 409, email đã tồn tại |
| `P2002` | 23505 | C2 | 409, đã bình luận phòng này |
| `P2003` | 23503 | U3, V6, P7 | 409, dữ liệu đang được dùng |
| `P2003` | 23503 | P2, P6, B2, B4, C2 | 404, phòng hoặc vị trí vừa bị xoá |
| `P2025` | | Mọi API sửa, xoá | 404, dữ liệu vừa bị xoá |
| `P2039` | 23P01 | B2, B4 | 409, trùng lịch |

`P2039` là mã chung cho lỗi database chưa được Prisma phân loại, kể cả lỗi của ràng buộc CHECK (23514). Vì vậy phải đọc mã PostgreSQL bên trong, không được coi mọi `P2039` là trùng lịch:

```js
const EXCLUSION_VIOLATION = "23P01";

export const isOverlapError = (err) =>
  err.meta?.driverAdapterError?.cause?.originalCode === EXCLUSION_VIOLATION;
```

## 6. Truy vấn cần chú ý

**Kiểm tra ngày trước khi tới database.** JavaScript âm thầm đổi ngày không có thật: `new Date("2000-02-30")` thành ngày 1 tháng 3, nên database không phát hiện được. Kiểm tra bằng zod trên chuỗi gốc, rồi mới lấy phần ngày:

```js
export const dayField = z
  .union([z.iso.date(), z.iso.datetime({ offset: true, local: true })])
  .transform((text) => new Date(text.slice(0, 10)));
```

**Tìm phòng trống (E1)** không cần SQL riêng. Điều kiện trùng là "đến trước ngày tôi đi, và đi sau ngày tôi đến":

```js
const where = {
  khach: { gte: soLuongKhach },
  ...(maViTri && { maViTri }),
  datPhong: { none: { ngayDen: { lt: ngayDi }, ngayDi: { gt: ngayDen } } },
};
```

**Các ngày đã kín (E6)**: chỉ lấy hai cột ngày, không lấy thông tin người đặt:

```js
const bookedRanges = await prisma.datPhong.findMany({
  where: { maPhong, ngayDi: { gt: today } },
  select: { ngayDen: true, ngayDi: true },
  orderBy: { ngayDen: "asc" },
});
```

**Đơn đặt trả kèm tóm tắt (B1 đến B4, B6, E5)** dùng chung một `include`, nên chỉ tốn một lần gọi Prisma cho cả danh sách:

```js
export const bookingInclude = {
  phong: { select: { id: true, tenPhong: true, hinhAnh: true, khach: true } },
  nguoiDung: { select: { id: true, name: true, avatar: true } },
};
```

**Phòng trả kèm vị trí và người tạo (P1 đến P8, E1)** cũng dùng chung một `include`:

```js
export const roomInclude = {
  viTri: { select: { id: true, tenViTri: true, tinhThanh: true } },
  nguoiTao: { select: { id: true, name: true, avatar: true } },
};
```

**Tìm theo từ khoá (BR08)**: Prisma không hỗ trợ `unaccent`. Lấy id của một trang bằng `$queryRaw`, rồi dùng `findMany` lấy đủ dữ liệu:

```js
const rows = await prisma.$queryRaw`
  SELECT id FROM phong
  WHERE strpos(lower(unaccent(ten_phong)), lower(unaccent(${keyword}))) > 0
  ORDER BY id DESC LIMIT ${take} OFFSET ${skip}`;
```

Dùng `strpos` thay cho `ILIKE` để `%` và `_` được tìm như chữ thường. Từ khoá luôn là tham số, không nối chuỗi vào SQL.

**Ngày hôm nay (BR11, BR15, BR17, E6)** lấy theo múi giờ `Asia/Ho_Chi_Minh`, vì server deploy chạy giờ UTC.

## 7. Cài đặt

```powershell
npm install prisma@7.10.1 @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 --save-exact
```

- Địa chỉ database nằm trong `prisma7.config.ts`, không nằm trong `schema.prisma`. Lấy lại file này từ dự án `ORM`.
- Docker Compose mở cổng **5433** trên máy, vì container của dự án `ORM` đang dùng 5432.
- Trên Neon, dùng địa chỉ **không** qua connection pooling để chạy migration.
- Thứ tự trên máy mới: `npm install`, tạo `.env`, `docker compose up -d --wait`, `npx prisma generate`, `npx prisma migrate deploy`, `npx prisma db seed`.

## 8. Dữ liệu mẫu

| Dữ liệu | Số lượng | Ghi chú |
|---|---|---|
| Admin | 1 | Email và mật khẩu lấy từ `ADMIN_EMAIL`, `ADMIN_PASSWORD`, không ghi trong code |
| USER | 3 | Mật khẩu mẫu ghi trong README |
| Vị trí | 6 | Có dấu tiếng Việt để thử tìm kiếm |
| Phòng | 15 | Đủ để thử phân trang, thuộc nhiều chủ |
| Đơn đặt | 12 | 9 đơn đã ở xong của 9 cặp người và phòng khác nhau, 3 đơn sắp tới để thử trùng lịch. Ngày tính từ ngày chạy seed, để đơn sắp tới không bị quá hạn |
| Bình luận | 8 | Chỉ của người đã ở, không có chủ phòng. Còn một đơn đã ở chưa bình luận để thử C2 |

Seed chạy trong một transaction và bỏ qua nếu dữ liệu mẫu đã có, nên chạy nhiều lần không sinh dữ liệu trùng.
