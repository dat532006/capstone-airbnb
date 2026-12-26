# 02. API Contract

Muốn đổi API thì sửa file này trước, sửa code sau. Các mã D và BR nằm trong [01-requirements](01-requirements.md).

Đường dẫn, phương thức, tên tham số và tên trường trong body lấy từ [swagger mẫu](https://airbnbnew.cybersoft.edu.vn/swagger). Dữ liệu trả về do dự án tự quy định, vì swagger mẫu không mô tả (D14). API có mã bắt đầu bằng E là phần thêm, không có trong swagger.

## 1. Quy ước chung

- Base URL: `http://localhost:3000/api`
- Body là `application/json`, trừ 3 API upload (U8, V7, P8) dùng `multipart/form-data`.
- Token gửi trong header `token: <jwt>`, đúng tên header của swagger mẫu. Không có tiền tố `Bearer`.
- Không cần header `tokenCybersoft`.
- Mọi chuỗi trừ `password` được bỏ khoảng trắng hai đầu trước khi kiểm tra. Chuỗi chứa ký tự NUL (`\u0000`) trả 400, vì PostgreSQL không lưu được.
- Id là số nguyên từ 1 đến 2147483647, giá trị khác trả 400.
- Trường lạ hoặc trường ghi "bỏ qua" không gây lỗi, để body mẫu của swagger vẫn dùng được. Swagger UI phải ghi rõ các trường bị bỏ qua, nhất là `hinhAnh`.
- Tạo mới thành công trả 201. Swagger mẫu chỉ khai báo 200.
- Đường dẫn cố định phải khai báo trước đường dẫn có `{id}` cùng phương thức: U4 trước U5, V3 trước V4, P3, P4 và E1 trước P5. Nếu không, Express hiểu tên đường dẫn là `{id}`.

### Mức quyền

| Ký hiệu | Ý nghĩa |
|---|---|
| Công khai | Không cần token |
| Đăng nhập | Token hợp lệ |
| Chủ | Người tạo ra dữ liệu, hoặc admin nếu có ghi |
| Admin | Token của tài khoản có `role` là `ADMIN` |

### Dạng trả về

Thành công:

```json
{ "statusCode": 200, "message": "Lấy phòng thành công", "content": {}, "dateTime": "2026-12-27T03:00:00.000Z" }
```

Lỗi (`errors` chỉ có khi dữ liệu không hợp lệ):

```json
{
  "statusCode": 400,
  "message": "Dữ liệu không hợp lệ",
  "content": null,
  "errors": [{ "field": "email", "message": "Email không đúng định dạng" }],
  "dateTime": "2026-12-27T03:00:00.000Z"
}
```

Mã HTTP luôn bằng `statusCode`. Từ đây, "trả về" nghĩa là giá trị của `content`.

### Phân trang

Các API có `phan-trang-tim-kiem` và E1 nhận:

| Query | Quy tắc |
|---|---|
| `pageIndex` | mặc định 1, từ 1 đến 2147483647 |
| `pageSize` | mặc định 10, từ 1 đến 50 |
| `keyword` | không bắt buộc, tối đa 255 ký tự. Bỏ trống thì lấy tất cả (E1 không có trường này) |

```json
{ "pageIndex": 1, "pageSize": 10, "totalRow": 0, "data": [] }
```

Trang vượt quá trang cuối trả `data` rỗng, không báo lỗi. Mọi danh sách sắp xếp mới nhất trước, theo `id` giảm dần, trừ E6 sắp xếp theo ngày.

### Ngày

- `ngayDen`, `ngayDi`: nhận `2027-01-10` hoặc `2027-01-10T14:00:00Z`. Server chỉ lấy phần ngày **đúng như client ghi**, không đổi múi giờ.
- Ngày không có thật như `2027-02-30` trả 400.
- Trả về dạng `2027-01-10T00:00:00.000Z`. Frontend lấy 10 ký tự đầu để hiển thị.
- `birthday`: nhận và trả về `YYYY-MM-DD`.
- `ngayBinhLuan`: ISO 8601 theo UTC.

### Thứ tự kiểm tra

1. Token (401)
2. Quyền admin, với API chỉ dành cho admin (403)
3. Dữ liệu và file (400, 413)
4. Dữ liệu có tồn tại (404)
5. Quyền của chủ (403)
6. Quy tắc nghiệp vụ và xung đột (400, 403, 409)

Token được kiểm tra **trước khi nhận file**, để người chưa đăng nhập không gửi được file lên server. Ngoại lệ: JSON hỏng (400) hoặc quá 100KB (413) bị từ chối ngay khi đọc.

### Mã lỗi

| Mã | Khi nào |
|---|---|
| 400 | Dữ liệu, id, file không hợp lệ; JSON hỏng |
| 401 | Thiếu token, token sai hoặc hết hạn, người dùng đã bị xoá; sai email hoặc mật khẩu |
| 403 | Không đủ quyền; bình luận khi chưa ở hoặc là chủ phòng |
| 404 | Không tìm thấy dữ liệu hoặc đường dẫn |
| 409 | Trùng email, trùng lịch đặt, bình luận lần hai, xoá dữ liệu đang được dùng, sửa hoặc huỷ đơn đã tới ngày đến |
| 413 | Ảnh quá 5MB hoặc JSON quá 100KB |
| 500 | Lỗi server, không trả chi tiết |

Mã 401 áp dụng cho mọi API cần token, 400 cho mọi API có tham số, nên bên dưới không nhắc lại.

### Kiểu dữ liệu dùng chung

**NguoiDung** (hồ sơ đầy đủ, chỉ chính chủ và admin xem được)

```json
{
  "id": 1, "name": "Nguyễn An", "email": "an@example.com", "phone": "0901234567",
  "birthday": "2000-05-20", "gender": true, "role": "USER", "avatar": null
}
```

**NguoiDungTomTat** (hiển thị công khai): `{ "id": 1, "name": "Nguyễn An", "avatar": null }`

**ViTri**

```json
{ "id": 1, "tenViTri": "Quận 1", "tinhThanh": "Hồ Chí Minh", "quocGia": "Việt Nam", "hinhAnh": null }
```

**Phong**

```json
{
  "id": 10, "tenPhong": "Căn hộ ven sông", "khach": 4, "phongNgu": 2, "giuong": 2, "phongTam": 1,
  "moTa": "Gần chợ Bến Thành", "giaTien": 850000,
  "mayGiat": true, "banLa": true, "tivi": true, "dieuHoa": true, "wifi": true,
  "bep": true, "doXe": false, "hoBoi": false, "banUi": true,
  "maViTri": 1, "hinhAnh": null,
  "viTri": { "id": 1, "tenViTri": "Quận 1", "tinhThanh": "Hồ Chí Minh" },
  "nguoiTao": { "id": 1, "name": "Nguyễn An", "avatar": null }
}
```

**DatPhong**

```json
{
  "id": 5, "maPhong": 10, "maNguoiDung": 2, "soLuongKhach": 2, "giaTien": 850000,
  "ngayDen": "2027-01-10T00:00:00.000Z", "ngayDi": "2027-01-15T00:00:00.000Z",
  "phong": { "id": 10, "tenPhong": "Căn hộ ven sông", "hinhAnh": null, "khach": 4 },
  "nguoiDung": { "id": 2, "name": "Trần Bình", "avatar": null }
}
```

`phong` và `nguoiDung` được trả kèm để màn hình không phải gọi thêm API cho từng đơn. `giaTien` là giá một đêm lúc đặt (BR19).

**BinhLuan**

```json
{
  "id": 7, "maPhong": 10, "noiDung": "Phòng sạch", "saoBinhLuan": 5,
  "ngayBinhLuan": "2026-12-26T03:00:00.000Z",
  "nguoiBinhLuan": { "id": 2, "name": "Trần Bình", "avatar": null }
}
```

**Ảnh** (`hinhAnh`, `avatar`): `null`, địa chỉ đầy đủ `https://...` khi lưu trên Cloudinary, hoặc đường dẫn `/images/...` trên server khi `IMAGE_STORAGE=local` (D13). Xem ảnh không cần token.

## 2. Xác thực

| Mã | API | Quyền | Trả về |
|---|---|---|---|
| A1 | `POST /auth/signup` | Công khai | 201, NguoiDung |
| A2 | `POST /auth/signin` | Công khai | 200, `{ "user": NguoiDung, "token": "<jwt>" }` |

**A1**

| Trường | Quy tắc |
|---|---|
| `name` | bắt buộc, 1 đến 255 ký tự |
| `email` | bắt buộc, đúng định dạng, tối đa 255 ký tự |
| `password` | bắt buộc, ít nhất 6 ký tự, tối đa 72 byte (giới hạn của bcrypt) |
| `phone` | không bắt buộc, 9 đến 15 chữ số, có thể có `+` ở đầu |
| `birthday` | không bắt buộc, `YYYY-MM-DD`, từ năm 1900 tới hôm nay |
| `gender` | không bắt buộc, `true` là nam, `false` là nữ |
| `id`, `role` | bỏ qua (BR04) |

Trường không bắt buộc mà gửi chuỗi rỗng thì lưu `null`. **409** email đã tồn tại.

**A2**: `email` và `password`, đều bắt buộc. **401** "Email hoặc mật khẩu không đúng" cho cả hai trường hợp. Token ký bằng HS256, chỉ chứa `id`, hết hạn sau 1 ngày (`JWT_EXPIRES_IN`).

## 3. Người dùng

| Mã | API | Quyền | Trả về |
|---|---|---|---|
| U1 | `GET /users` | Admin | 200, mảng NguoiDung |
| U2 | `POST /users` | Admin | 201, NguoiDung |
| U3 | `DELETE /users?id=` | Admin | 200, `{ "id": 2 }` |
| U4 | `GET /users/phan-trang-tim-kiem` | Admin | 200, trang NguoiDung |
| U5 | `GET /users/{id}` | Chính mình, admin | 200, NguoiDung |
| U6 | `PUT /users/{id}` | Chính mình, admin | 200, NguoiDung |
| U7 | `GET /users/search/{TenNguoiDung}` | Admin | 200, mảng NguoiDung |
| U8 | `POST /users/upload-avatar` | Đăng nhập | 200, NguoiDung |

- **U2**: giống A1, thêm `role` là `USER` (mặc định) hoặc `ADMIN`. **409** trùng email.
- **U3**: **404** · **409** người dùng có phòng, đơn đặt hoặc bình luận (D10), hoặc admin tự xoá mình (BR06).
- **U4**: `keyword` tìm trong `name` và `email`. **U7** chỉ tìm trong `name`.
- **U5, U6**: USER gọi id của người khác luôn nhận **403**, kể cả khi id không tồn tại, để không lộ id nào có thật. Admin nhận **404**.
- **U6**: thay toàn bộ `name`, `email`, `phone`, `birthday`, `gender`, quy tắc như A1. `password` không đổi được ở đây. `role` do USER gửi bị bỏ qua; admin không gửi thì giữ nguyên. **409** trùng email hoặc admin tự hạ quyền mình.
- **U8**: trường file `formFile`, áp dụng cho người trong token. **400** thiếu file, sai loại hoặc file ảnh hỏng · **413**.

## 4. Vị trí

| Mã | API | Quyền | Trả về |
|---|---|---|---|
| V1 | `GET /vi-tri` | Công khai | 200, mảng ViTri |
| V2 | `POST /vi-tri` | Admin | 201, ViTri |
| V3 | `GET /vi-tri/phan-trang-tim-kiem` | Công khai | 200, trang ViTri |
| V4 | `GET /vi-tri/{id}` | Công khai | 200, ViTri |
| V5 | `PUT /vi-tri/{id}` | Admin | 200, ViTri |
| V6 | `DELETE /vi-tri/{id}` | Admin | 200, `{ "id": 1 }` |
| V7 | `POST /vi-tri/upload-hinh-vitri?maViTri=` | Admin | 200, ViTri |

- **V2, V5**: `tenViTri`, `tinhThanh`, `quocGia` bắt buộc, 1 đến 255 ký tự. `id` và `hinhAnh` bỏ qua (D9).
- **V3**: `keyword` tìm trong cả ba trường trên.
- **V4 đến V7**: **404** không tìm thấy vị trí. **V6**: **409** vị trí đang có phòng.
- **V7**: file `formFile`, quy tắc như U8.

## 5. Phòng thuê

| Mã | API | Quyền | Trả về |
|---|---|---|---|
| P1 | `GET /phong-thue` | Công khai | 200, mảng Phong |
| P2 | `POST /phong-thue` | Đăng nhập | 201, Phong |
| P3 | `GET /phong-thue/lay-phong-theo-vi-tri?maViTri=` | Công khai | 200, mảng Phong |
| P4 | `GET /phong-thue/phan-trang-tim-kiem` | Công khai | 200, trang Phong |
| P5 | `GET /phong-thue/{id}` | Công khai | 200, Phong |
| P6 | `PUT /phong-thue/{id}` | Chủ phòng, admin | 200, Phong |
| P7 | `DELETE /phong-thue/{id}` | Chủ phòng, admin | 200, `{ "id": 10 }` |
| P8 | `POST /phong-thue/upload-hinh-phong?maPhong=` | Chủ phòng, admin | 200, Phong |
| E1 | `GET /phong-thue/tim-phong-trong` (thêm) | Công khai | 200, trang Phong |
| E6 | `GET /phong-thue/{id}/lich-da-dat` (thêm) | Công khai | 200, mảng khoảng ngày |

**P2, P6**

| Trường | Quy tắc |
|---|---|
| `tenPhong` | bắt buộc, 1 đến 255 ký tự |
| `khach`, `giuong` | bắt buộc, số nguyên từ 1 đến 50 |
| `phongNgu`, `phongTam` | bắt buộc, số nguyên từ 0 đến 50 |
| `giaTien` | bắt buộc, số nguyên từ 1 đến 2147483647, VND mỗi đêm |
| `moTa` | không bắt buộc, tối đa 2000 ký tự |
| `mayGiat`, `banLa`, `tivi`, `dieuHoa`, `wifi`, `bep`, `doXe`, `hoBoi`, `banUi` | boolean, mặc định `false` |
| `maViTri` | bắt buộc, **404** nếu vị trí không tồn tại |
| `id`, `hinhAnh` | bỏ qua (D9) |

- **P3**: `maViTri` bắt buộc, **404** vị trí không tồn tại. Vị trí chưa có phòng trả mảng rỗng.
- **P4**: `keyword` tìm trong `tenPhong`.
- **P5 đến P8**: **404** không tìm thấy phòng. **P6 đến P8**: **403** không phải chủ phòng.
- **P7**: **409** phòng đã có đơn đặt hoặc bình luận.
- **P8**: file `formFile`, quy tắc như U8. Quyền chủ phòng được kiểm tra **trước khi** ảnh được lưu, để người bị từ chối không làm mất ảnh cũ.

**E1**

| Query | Quy tắc |
|---|---|
| `ngayDen`, `ngayDi` | bắt buộc, theo BR11 |
| `maViTri` | không bắt buộc. Vị trí không tồn tại trả danh sách rỗng |
| `soLuongKhach` | không bắt buộc, mặc định 1 |
| `pageIndex`, `pageSize` | như mục 1 |

Trả các phòng đủ sức chứa và không có đơn nào trùng đêm.

**E6** trả các khoảng đã có người đặt mà `ngayDi` sau hôm nay, sớm nhất trước. Không trả thông tin người đặt, vì API này công khai. **404** không tìm thấy phòng.

```json
[{ "ngayDen": "2027-01-10T00:00:00.000Z", "ngayDi": "2027-01-15T00:00:00.000Z" }]
```

## 6. Đặt phòng

| Mã | API | Quyền | Trả về |
|---|---|---|---|
| B1 | `GET /dat-phong` | Admin | 200, mảng DatPhong |
| B2 | `POST /dat-phong` | Đăng nhập | 201, DatPhong |
| B3 | `GET /dat-phong/{id}` | Người đặt, chủ phòng, admin | 200, DatPhong |
| B4 | `PUT /dat-phong/{id}` | Người đặt, admin | 200, DatPhong |
| B5 | `DELETE /dat-phong/{id}` | Người đặt, chủ phòng, admin | 200, `{ "id": 5 }` |
| B6 | `GET /dat-phong/lay-theo-nguoi-dung/{MaNguoiDung}` | Chính mình, admin | 200, mảng DatPhong |
| E5 | `GET /dat-phong/lay-theo-phong/{MaPhong}` (thêm) | Chủ phòng, admin | 200, mảng DatPhong |

**B2, B4**

| Trường | Quy tắc |
|---|---|
| `maPhong` | bắt buộc, **404** nếu phòng không tồn tại |
| `ngayDen`, `ngayDi` | bắt buộc, theo BR11 |
| `soLuongKhach` | bắt buộc, số nguyên từ 1 tới `khach` của phòng, vượt quá trả **400** |
| `id`, `maNguoiDung`, `giaTien` | bỏ qua (D2, BR19). Khi admin sửa đơn, người đặt không đổi |

- **B2, B4**: **409** "Phòng đã có người đặt trong khoảng ngày này".
- **B3 đến B5**: **404** không tìm thấy đơn · **403** không đủ quyền.
- **B4**: **409** đơn đã tới ngày đến. **B5**: cũng vậy, trừ admin (BR15).
- **B6**: **403** khi xem đơn của người khác. Admin gọi id không tồn tại nhận mảng rỗng.
- **E5**: **404** không tìm thấy phòng · **403** không phải chủ phòng.

## 7. Bình luận

| Mã | API | Quyền | Trả về |
|---|---|---|---|
| C1 | `GET /binh-luan` | Công khai | 200, mảng BinhLuan |
| C2 | `POST /binh-luan` | Đăng nhập, đã ở | 201, BinhLuan |
| C3 | `PUT /binh-luan/{id}` | Người viết | 200, BinhLuan |
| C4 | `DELETE /binh-luan/{id}` | Người viết, admin | 200, `{ "id": 7 }` |
| C5 | `GET /binh-luan/lay-binh-luan-theo-phong/{MaPhong}` | Công khai | 200, mảng BinhLuan |

- **C2**: `maPhong` bắt buộc; `noiDung` và `saoBinhLuan` theo BR16. `id`, `maNguoiBinhLuan`, `ngayBinhLuan` bỏ qua. **404** phòng không tồn tại · **403** chưa từng ở phòng này hoặc là chủ phòng (BR17) · **409** đã bình luận phòng này (BR21).
- **C3**: `noiDung` và `saoBinhLuan`, các trường khác bỏ qua (BR18). `ngayBinhLuan` giữ nguyên.
- **C3, C4**: **404** không tìm thấy bình luận · **403** không đủ quyền.
- **C5**: **404** phòng không tồn tại.
