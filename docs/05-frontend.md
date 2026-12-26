# 05. Kiến trúc và frontend

Phần 1 và 2 mô tả cách FE, BE, DB nối với nhau. Từ phần 3 là thiết kế frontend. Các mã API nằm trong [02-api-contract](02-api-contract.md); D và BR nằm trong [01-requirements](01-requirements.md).

## 1. Kiến trúc tổng thể

```mermaid
flowchart TB
  subgraph Vercel
    FE["Frontend: React 19 + Vite"]
  end
  subgraph Render
    MW["Middleware: token, quyền, kiểm tra dữ liệu, nhận file"]
    CT["Controller"]
    SV["Service: nghiệp vụ"]
    MW --> CT --> SV
  end
  subgraph Neon
    DB[("PostgreSQL 17")]
  end
  CL["Cloudinary: ảnh"]
  FE -- "HTTPS, JSON, header token" --> MW
  SV -- "Prisma 7" --> DB
  SV -- "tải ảnh lên" --> CL
  FE -. "hiển thị ảnh" .-> CL
```

| Phần | Chịu trách nhiệm | Không làm |
|---|---|---|
| Frontend | Hiển thị, nhập liệu, báo lỗi dễ hiểu | Không quyết định quyền. Ẩn nút chỉ để dễ dùng, server luôn kiểm tra lại |
| Backend | Xác thực, phân quyền, kiểm tra dữ liệu, nghiệp vụ | Không tự kiểm tra trùng lịch bằng cách đọc rồi ghi |
| Database | Lưu dữ liệu, chặn email trùng, lịch trùng, bình luận trùng, xoá dữ liệu đang dùng | Không chứa nghiệp vụ khác |

### Môi trường

| | Máy cá nhân | Deploy |
|---|---|---|
| Frontend | `http://localhost:5173` | Vercel |
| Backend | `http://localhost:3000` | Render |
| Database | Docker, cổng 5433 | Neon |
| Ảnh | Thư mục trên máy (`IMAGE_STORAGE=local`) | Cloudinary |

Frontend chỉ cần một biến: `VITE_API_ORIGIN`, là địa chỉ backend không có `/api` ở cuối. Biến này được đọc lúc build, nên đổi xong phải deploy lại.

Backend mở CORS cho mọi địa chỉ. Việc này chấp nhận được vì token nằm trong header, không nằm trong cookie, nên trang web khác không mượn được phiên đăng nhập.

## 2. Hai luồng chính

### Đăng nhập và tải lại trang

```mermaid
sequenceDiagram
  participant FE as Frontend
  participant BE as Backend
  participant DB as Database
  FE->>BE: A2 email, password
  BE->>DB: tìm người dùng, so mật khẩu
  BE-->>FE: user, token
  FE->>FE: lưu token và id vào localStorage
  Note over FE: Người dùng tải lại trang
  FE->>BE: U5 /users/{id}, header token
  BE->>DB: đọc lại người dùng và quyền
  BE-->>FE: user, hoặc 401 thì về trang đăng nhập
```

Swagger không có API "tôi là ai", nên frontend lưu id cùng token rồi gọi U5.

### Đặt phòng khi có người khác đặt cùng lúc

```mermaid
sequenceDiagram
  participant A as Khách A
  participant B as Khách B
  participant BE as Backend
  participant DB as Database
  A->>BE: B2 phòng 10, ngày 10 đến 15
  B->>BE: B2 phòng 10, ngày 12 đến 14
  BE->>DB: ghi đơn của A
  DB-->>BE: thành công
  BE->>DB: ghi đơn của B
  DB-->>BE: từ chối, mã 23P01
  BE-->>A: 201
  BE-->>B: 409, đã có người đặt
  B->>BE: E6 tải lại các ngày đã kín
```

## 3. Các trang

| Đường dẫn | Trang | Ai vào được | API |
|---|---|---|---|
| `/` | Trang chủ: ô tìm kiếm, vị trí, phòng mới | Mọi người | V1, P4 |
| `/tim-phong` | Kết quả tìm kiếm | Mọi người | V1, E1, P3, P4 |
| `/phong/:id` | Chi tiết phòng, đặt phòng, bình luận | Mọi người; đặt phòng cần đăng nhập | P5, E6, B2, B6, C2, C3, C4, C5 |
| `/dang-nhap` | Đăng nhập | Khách | A2 |
| `/dang-ky` | Đăng ký, xong thì tự đăng nhập | Khách | A1, A2 |
| `/ho-so` | Sửa hồ sơ, đổi avatar | Đăng nhập | U5, U6, U8 |
| `/chuyen-di` | Đơn đặt của tôi: sửa, huỷ | Đăng nhập | B4, B5, B6, E6 |
| `/cho-thue` | Phòng của tôi | Đăng nhập | P1, P7 |
| `/cho-thue/them` | Đăng phòng mới | Đăng nhập | V1, P2, P8 |
| `/cho-thue/:id` | Sửa phòng, đổi ảnh | Chủ phòng, admin | V1, P5, P6, P8 |
| `/cho-thue/:id/don-dat` | Đơn đặt của một phòng | Chủ phòng, admin | B5, E5, P5 |
| `/quan-tri/nguoi-dung` | Quản lý người dùng | Admin | U2, U3, U4, U6 |
| `/quan-tri/vi-tri` | Quản lý vị trí | Admin | V2, V3, V5, V6, V7 |
| `/quan-tri/phong` | Quản lý phòng | Admin | P4, P7 |
| `/quan-tri/don-dat` | Mọi đơn đặt | Admin | B1, B5 |
| `*` | Không tìm thấy trang | Mọi người | |

Năm API không có màn hình nào dùng: U1, U7, V4, B3, C1. Chúng vẫn được viết đủ theo swagger và được kiểm tra bằng test và Postman.

### Vào trang không đủ quyền

- Chưa đăng nhập: chuyển tới `/dang-nhap`, đăng nhập xong quay lại trang định mở.
- Đăng nhập rồi mà mở `/dang-nhap` hoặc `/dang-ky`: về trang chủ.
- USER mở `/quan-tri/...`, hoặc mở trang của phòng không phải mình: hiện "Bạn không có quyền xem trang này".

### Chọn API ở trang tìm phòng

Điều kiện nằm trên URL, ví dụ `/tim-phong?maViTri=1&ngayDen=2027-01-10&ngayDi=2027-01-15&soLuongKhach=2`, nên chia sẻ và tải lại trang được.

| Trên URL có | Gọi |
|---|---|
| `ngayDen` và `ngayDi` | E1, kèm `maViTri` và `soLuongKhach` nếu có |
| Chỉ `maViTri` | P3 |
| `keyword`, hoặc không có gì | P4 |

Tìm theo tên và tìm theo ngày là hai ô riêng, vì E1 không nhận `keyword`. Ô số khách chỉ mở sau khi chọn ngày, vì P3 và P4 không lọc theo số khách.

## 4. Bố cục màn hình

Trên điện thoại, mọi cột xếp thành một cột theo thứ tự từ trái sang phải.

**Trang chủ**

```
┌───────────────────────────────────────────────────┐
│ Logo     [Tìm theo tên phòng]    Cho thuê  Avatar │
├───────────────────────────────────────────────────┤
│ [Vị trí ▾] [Ngày đến] [Ngày đi] [Số khách] [Tìm]  │
├───────────────────────────────────────────────────┤
│ Vị trí:   [ảnh] [ảnh] [ảnh] [ảnh] [ảnh] [ảnh]     │
│ Phòng mới:                                        │
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐       │
│ │  ảnh   │ │  ảnh   │ │  ảnh   │ │  ảnh   │       │
│ │ tên    │ │ tên    │ │ tên    │ │ tên    │       │
│ │ giá/đêm│ │ giá/đêm│ │ giá/đêm│ │ giá/đêm│       │
│ └────────┘ └────────┘ └────────┘ └────────┘       │
└───────────────────────────────────────────────────┘
```

**Chi tiết phòng**

```
┌───────────────────────────────┬───────────────────┐
│ Ảnh lớn                       │ 850.000 đ / đêm   │
│ Tên phòng, vị trí, chủ phòng  │ [Ngày đến]        │
│ 4 khách, 2 phòng ngủ, 2 giường│ [Ngày đi]         │
│ Tiện nghi: Wifi, Bếp, Tivi    │ [Số khách]        │
│ Mô tả                         │ 5 đêm: 4.250.000 đ│
│                               │ [Đặt phòng]       │
│                               │ Đã kín:           │
│                               │ 10/01 đến 15/01   │
├───────────────────────────────┴───────────────────┤
│ Bình luận: điểm trung bình, danh sách, ô viết     │
└───────────────────────────────────────────────────┘
```

- Nút Đặt phòng của khách chưa đăng nhập dẫn tới trang đăng nhập.
- Vị trí lấy từ `viTri` trong P5, không phải gọi thêm API.
- Ô viết bình luận chỉ hiện khi đủ ba điều kiện: danh sách B6 có đơn của phòng này với `ngayDi` từ hôm nay trở về trước, người xem không phải chủ phòng, và chưa có bình luận của họ trong C5 (BR17, BR21).
- Nút sửa hiện với người viết, nút xoá hiện với người viết và admin.
- Điểm trung bình tính từ danh sách C5.

**Chuyến đi của tôi**

```
┌───────────────────────────────────────────────────┐
│ [Sắp tới]  [Đang ở và đã qua]                     │
│ ┌──────┐ Căn hộ ven sông                          │
│ │ ảnh  │ 10/01/2027 đến 15/01/2027, 2 khách       │
│ └──────┘ [Sửa] [Huỷ]                              │
└───────────────────────────────────────────────────┘
```

Đơn đã tới ngày đến nằm ở tab "Đang ở và đã qua", không có nút Sửa, Huỷ (BR15). Đơn có `ngayDi` từ hôm nay trở về trước có nút Viết bình luận, dẫn tới trang phòng. Form sửa giới hạn số khách theo `phong.khach`.

Trang đơn đặt của chủ phòng có nút Huỷ cho đơn chưa tới ngày đến. Trang đơn đặt của admin có nút Huỷ cho mọi đơn.

**Phòng của tôi và các trang quản trị** dùng chung một kiểu: tiêu đề, nút Thêm, ô tìm kiếm nếu API hỗ trợ, bảng dữ liệu, các nút trên từng dòng. Trên điện thoại, mỗi dòng thành một thẻ.

## 5. Cấu trúc thư mục

```
frontend/
├─ src/
│  ├─ api/                   client.js gọi API và đổi lỗi thành ApiError, session.js lưu phiên
│  ├─ auth/                  AuthProvider, auth-context, GuestOnly, RequireAuth, RequireAdmin
│  ├─ components/            Header, Layout, Field, Modal, RoomCard, BookingForm, ListPage, DataTable...
│  ├─ hooks/                 useFetch, usePagedList, useSubmit
│  ├─ pages/                 mỗi trang một file, trang quản trị nằm trong pages/admin/
│  ├─ utils/                 ngày, tiền, kiểm tra lịch, chọn API tìm phòng, đọc form, kiểm tra ảnh
│  ├─ App.jsx                khai báo đường dẫn
│  ├─ main.jsx
│  └─ index.css
├─ tests/                    test cho utils
├─ .env.example
├─ vercel.json               mọi đường dẫn trả về index.html
└─ vite.config.js
```

Lấy lại từ `ORM/frontend`: `client.js`, `AuthProvider`, `Field`, `Modal`, `ConfirmDialog`, `Status`, `vercel.json`, `vite.config.js`. Khi lấy phải đổi: header `Authorization` thành `token`, `data` thành `content`, API `/users/me` thành U5, tên trường snake_case thành camelCase, tên phân trang theo contract.

Hai chỗ phải viết lại, không chép được:
- `App.jsx` của `ORM` đưa mọi khách về trang đăng nhập. Dự án này có trang công khai, nên dùng `RequireAuth` và `RequireAdmin` bọc riêng từng nhóm trang.
- `Field` chưa có ô chọn và ô đánh dấu, trong khi form phòng cần cả hai cho vị trí và tiện nghi.

## 6. Quy ước

**Component**
- Tên component PascalCase, một component chính mỗi file. Hàm và biến camelCase, hook bắt đầu bằng `use`.
- Trang lo việc gọi API. Component trong `components/` nhận dữ liệu qua props và dùng lại được.

**Phiên đăng nhập**
- `AuthProvider` giữ một trong 4 trạng thái: đang tải, khách, đã đăng nhập, lỗi kết nối.
- Nhận 401 trong lúc đang có token: xoá phiên, về trang đăng nhập, báo "Phiên đăng nhập đã hết hạn".
- Sai mật khẩu ở A2 cũng là 401, nhưng chỉ hiện lỗi trên form.
- Sau U6 và U8 trên chính mình, cập nhật lại người dùng trên Header.

**Hiển thị lỗi**

| Mã | Cách hiện |
|---|---|
| 400 có `errors` | Dưới từng ô nhập tương ứng |
| 400 khác, 403, 409 | Hiện `message` của server gần nút vừa bấm |
| 404 | Trang hoặc khung "Không tìm thấy" |
| 413 | "Ảnh tối đa 5MB". Kiểm tra dung lượng trước khi gửi để báo sớm |
| 500, mất mạng | Thông báo chung và nút Thử lại |

- Nhận 409 khi đặt phòng thì tải lại E6 để hiện ngày vừa kín.
- Backend gói miễn phí có thể mất khoảng một phút để thức dậy, nên chờ lâu thì hiện "Máy chủ đang khởi động".
- Mỗi danh sách có đủ 4 trạng thái: đang tải, lỗi, rỗng, có dữ liệu. Nút gửi bị khoá trong lúc chờ.

**Ngày và tiền**
- Ô ngày dùng `<input type="date">`, gửi nguyên chuỗi `YYYY-MM-DD` và so sánh trực tiếp dạng chuỗi. Không tạo `Date` từ các chuỗi này rồi hiển thị theo giờ máy, vì có thể lệch một ngày.
- Form báo trước giới hạn 30 đêm và 365 ngày (BR11).
- Hiển thị `DD/MM/YYYY`. Hôm nay tính theo giờ Việt Nam, giống server.
- Ô ngày của trình duyệt không khoá được từng ngày, nên trang liệt kê các khoảng đã kín và báo trùng ngay trên form. Khi sửa đơn thì bỏ qua khoảng của chính đơn đó.
- Tổng tiền là số đêm nhân `giaTien`: lấy giá của phòng khi đang đặt, lấy giá trong đơn khi xem đơn đã có. Định dạng bằng `Intl.NumberFormat("vi-VN")`.

**Ảnh**
- Giá trị bắt đầu bằng `/` thì ghép với `VITE_API_ORIGIN`, còn lại dùng nguyên. `null` thì hiện ảnh thay thế.
- Upload gửi `FormData` với trường `formFile` và không tự đặt `Content-Type`.
- Đăng phòng gồm hai bước: P2 rồi P8. Nếu P8 lỗi thì phòng đã được tạo, nên chuyển tới trang sửa phòng và báo "Đã tạo phòng, chưa tải được ảnh". Không gọi lại P2.

**Dễ dùng với mọi người**
- Mọi ô nhập có nhãn, lỗi được nối với ô nhập, dùng được bằng bàn phím.
- Xoá và huỷ luôn hỏi lại.
