# 04. Kế hoạch task

Các mã A, U, V, P, B, C, E nằm trong [02-api-contract](02-api-contract.md); BR, D, N nằm trong [01-requirements](01-requirements.md). Thiết kế giao diện nằm trong [05-frontend](05-frontend.md).

## 1. Tổng quan

| Giai đoạn | Task | Kết quả |
|---|---|---|
| 0. Thiết kế | T00 | Tài liệu được duyệt |
| 1. Nền tảng | T01 đến T04 | Server chạy, có database và dữ liệu mẫu |
| 2. Tài khoản | T05 đến T07 | Đăng ký, đăng nhập, phân quyền, quản lý người dùng |
| 3. Nghiệp vụ | T08 đến T12 | Đủ 36 API theo swagger và 3 API thêm |
| 4. Tài liệu và deploy | T13 đến T15 | Swagger UI, Postman, bản chạy thật. Lần deploy đầu làm ngay sau T06 |
| 5. Frontend | T16 đến T18 | Giao diện để demo |
| 6. Nộp bài | T19 | Đủ 3 link cần nộp |

```mermaid
flowchart LR
  T01 --> T02 --> T03 --> T04 --> T05 --> T06
  T06 --> T15a["T15 lần 1"]
  T06 --> T07
  T06 --> T08 --> T09 --> T10 --> T11
  T08 --> T12
  T07 --> T13
  T10 --> T13
  T11 --> T13
  T12 --> T13
  T13 --> T14 --> T15b["T15 lần 2"] --> T16 --> T17 --> T18 --> T19
  T15a --> T15b
```

Sau T06, hai người có thể làm song song: một người làm T07, một người làm T08.

## 2. Quy trình làm việc

- **Trello** có 4 cột: Cần làm, Đang làm, Đang review, Xong. Mỗi task là một thẻ, gồm người phụ trách và các dòng "Xong khi" làm checklist.
- **Nhánh**: `feature/T10-dat-phong`. Không commit thẳng vào `main`.
- **Commit** theo dạng `feat: add booking API`, `fix:`, `docs:`, `test:`.
- **Pull request**: gắn link thẻ Trello. Chỉ merge khi ESLint và test đều qua.
- Test được viết **trong cùng task** với API, không để dồn về cuối. Mỗi API có ít nhất một trường hợp thành công và các mã lỗi ghi trong contract.

## 3. Cấu trúc thư mục

```
├─ docs/                    tài liệu thiết kế
├─ postman/                 collection và ảnh mẫu
├─ prisma/                  schema.prisma, migrations/, seed.js
├─ src/
│  ├─ common/               env, prisma, response, app-error, pagination, dates, image-storage
│  ├─ middlewares/          require-auth (có requireAdmin), validate, upload-image, error-handler
│  ├─ modules/
│  │  ├─ auth/              mỗi module: router, controller, service, schema
│  │  ├─ users/
│  │  ├─ vi-tri/
│  │  ├─ phong-thue/
│  │  ├─ dat-phong/
│  │  └─ binh-luan/
│  ├─ swagger/              tài liệu OpenAPI cho Swagger UI
│  ├─ app.js                tạo app, không mở cổng (để test import được)
│  └─ server.js             mở cổng
├─ tests/
├─ frontend/                React, chi tiết ở 05-frontend
├─ docker-compose.yml
├─ render.yaml              cấu hình deploy backend
├─ prisma7.config.ts
└─ .env.example
```

Router khai báo đường dẫn và middleware. Controller đọc dữ liệu và trả kết quả. Service chứa nghiệp vụ và gọi Prisma.

## 4. Chi tiết task

### Giai đoạn 0. Thiết kế

**T00. Duyệt thiết kế**
- [x] Chọn Airbnb, duyệt kiến trúc và D1 đến D7
- [x] Duyệt bổ sung frontend và D15
- [x] Review độc lập, đã sửa tài liệu theo kết quả
- [x] Duyệt D8 đến D14 và D16 đến D21
- [ ] Tạo bảng Trello, chia người phụ trách

### Giai đoạn 1. Nền tảng

**T01. Khởi tạo dự án**
- [x] `git init`, repository public, `.gitignore`, `package.json` dùng ES Modules. Không đưa file PDF đề bài lên GitHub
- [x] ESLint với `no-unused-vars` là lỗi, viết cấu hình mới vì backend `ORM` chưa có
- [x] `.env.example`: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `IMAGE_STORAGE`, `UPLOAD_DIR`, `CLOUDINARY_URL`, `CLOUDINARY_FOLDER`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- Xong khi: `npm run lint` qua; `git status` không thấy `.env` và `node_modules`

**T02. Database**
- [x] Docker Compose với PostgreSQL 17, cổng 5433, và một database riêng cho test
- [x] Schema và migration theo 03-database
- Xong khi: `migrate deploy` chạy được trên database trống; `migrate dev` lần hai không báo lệch; ghi hai đơn trùng ngày bằng SQL bị từ chối

**T03. Khung Express**
- [x] Lấy từ dự án `ORM`: kiểm tra biến môi trường, `AppError`, xử lý lỗi, `validate`, phân trang, chặn ký tự NUL. Đổi tên biến sang camelCase
- [x] Viết lại `resetDatabase` của test: xoá lần lượt bình luận, đơn đặt, phòng, vị trí, người dùng. Bản cũ dựa vào `CASCADE` nên sẽ lỗi với `RESTRICT`
- [x] Dạng trả về theo contract, có `content` và `dateTime`
- Xong khi: đường dẫn lạ trả 404, JSON hỏng trả 400, JSON quá 100KB trả 413, đều đúng dạng của contract; `2027-02-30`, chuỗi có ký tự NUL và `pageIndex` quá lớn đều bị từ chối

**T04. Dữ liệu mẫu**
- Xong khi: chạy seed hai lần không lỗi và không sinh dữ liệu trùng; thiếu `ADMIN_PASSWORD` thì seed báo lỗi rõ ràng

### Giai đoạn 2. Tài khoản

**T05. Đăng ký, đăng nhập** (A1, A2)
- Xong khi: gửi `role: "ADMIN"` vẫn tạo USER; email trùng khác hoa thường trả 409; sai email và sai mật khẩu trả cùng thông báo; không API nào trả `password`

**T06. Xác thực và phân quyền**
- [x] `requireAuth` đọc header `token`, chỉ nhận HS256, đọc lại người dùng từ database
- [x] `requireAdmin`, và hàm dùng chung kiểm tra "chủ hoặc admin"
- Xong khi: token thiếu, sai, hết hạn hoặc của người đã xoá đều trả 401; admin vừa bị hạ quyền nhận 403 dù token cũ còn hạn

**T07. Người dùng** (U1 đến U7)
- Xong khi: USER không xem và không sửa được người khác; USER gửi `role` không đổi được quyền; admin không tự xoá, không tự hạ quyền; xoá người có đơn đặt trả 409

### Giai đoạn 3. Nghiệp vụ

**T08. Vị trí và upload ảnh** (V1 đến V7, U8)
- [ ] Tạo tài khoản Cloudinary, đưa `CLOUDINARY_URL` vào `.env` và thử upload thật
- [x] `image-storage` với hai cách lưu `cloudinary` và `local` (D13)
- [x] Middleware chỉ nhận file vào bộ nhớ và kiểm tra loại. Service kiểm tra dữ liệu tồn tại, rồi quyền, sau đó mới lưu ảnh
- [x] Tên ảnh luôn ngẫu nhiên. Ghi database xong mới xoá ảnh cũ, nên ảnh đang dùng không bao giờ mất và trình duyệt không hiện ảnh cũ. Nếu nhiều request đổi ảnh của cùng một đối tượng đúng cùng lúc thì có thể thừa lại vài ảnh không dùng; chấp nhận vì hiếm và không ảnh hưởng dữ liệu
- [x] Ảnh trên Cloudinary nằm trong `CLOUDINARY_FOLDER`, ví dụ `dev/phong` và `prod/phong`. Cloudinary từ chối file hỏng thì trả 400, không phải 500
- [x] Xoá phòng, vị trí hoặc người dùng thì xoá ảnh sau khi đã xoá trong database. Xoá ảnh lỗi thì chỉ ghi log
- Xong khi: file văn bản đổi đuôi thành `.jpg` trả 400; ảnh quá 5MB trả 413; "da lat" tìm được "Đà Lạt"; tìm `%` không ra mọi vị trí; upload lên Cloudinary thật mở được ảnh

**T09. Phòng thuê** (P1 đến P8)
- Xong khi: người khác sửa phòng hoặc đổi ảnh nhận 403, phòng và ảnh cũ không đổi; `maNguoiTao` luôn là người trong token; xoá phòng có đơn đặt trả 409

**T10. Đặt phòng** (B1 đến B6)
- [x] Dùng chung một `include` để trả kèm tóm tắt phòng và người đặt
- [x] B2 và B4 ghi trong transaction, gọi `lockRooms` trước, theo mục 4 của 03-database
- [x] Đổi lỗi 23P01 thành 409, theo mục 5 của 03-database
- Xong khi: 10 request đặt cùng phòng cùng ngày chỉ 1 thành công, 9 nhận 409; đến đúng ngày khách trước đi thì được; sửa đơn mà giữ nguyên ngày không tự báo trùng với chính nó; đơn đã tới ngày đến thì người đặt và chủ phòng không huỷ được nhưng admin huỷ được; đơn 31 đêm và đơn đặt trước 366 ngày trả 400; đổi giá phòng không làm đổi giá của đơn cũ

**T11. Tìm phòng trống và lịch phòng** (E1, E5, E6)
- Xong khi: phòng vừa được đặt biến mất khỏi kết quả của đúng khoảng ngày đó, và hiện lại sau khi huỷ; E6 không chứa thông tin người đặt; người không phải chủ phòng gọi E5 nhận 403

**T12. Bình luận** (C1 đến C5)
- Xong khi: người chưa ở, người có đơn nhưng chưa tới ngày đi, và chủ phòng đều nhận 403; bình luận lần hai nhận 409, kể cả khi hai request gửi cùng lúc; người khác không sửa được; admin xoá được nhưng không sửa được

T12 chỉ cần dữ liệu đơn đặt có sẵn trong seed, nên làm được trước khi xong T10.

### Giai đoạn 4. Tài liệu và deploy

**T13. Swagger UI và Postman** (N03)
- [x] Swagger UI tại `/swagger`, có ô nhập `token`. Tài liệu viết ở `src/swagger/`, xem dạng JSON tại `/swagger/openapi.json`
- [x] Postman tự lưu token sau khi đăng nhập, mỗi request có test
- Xong khi: có test tự động so phương thức và đường dẫn trong `openapi.json` với danh sách 39 API viết sẵn trong test; collection chạy hai lần liên tiếp đều qua

**T14. README**
- [x] Viết bằng tiếng Anh. Các tài liệu trong `docs/` vẫn là tiếng Việt
- Xong khi: clone về thư mục mới, chỉ làm theo README là chạy được với `IMAGE_STORAGE=local`

**T15. Deploy backend** (N02), làm hai lần

Lần 1, ngay sau T06, để phát hiện sớm lỗi deploy:
- [ ] Tạo tài khoản Neon và Render rồi nhập các giá trị bí mật
- [ ] `render.yaml` lấy từ `ORM`. Migration và seed chạy trong `buildCommand`, vì gói miễn phí không có chỗ chạy lệnh tay. Thêm biến `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- Xong khi: đăng nhập admin được trên địa chỉ thật

Lần 2, sau T14:
- [ ] Thêm `IMAGE_STORAGE=cloudinary`, `CLOUDINARY_URL`, `CLOUDINARY_FOLDER=prod`
- Xong khi: đăng nhập, upload ảnh và đặt phòng chạy được trên địa chỉ thật; ảnh vẫn còn sau khi Render khởi động lại

### Giai đoạn 5. Frontend

**T16. Khung, tài khoản và deploy** (N02)
- [x] Lấy phần dùng lại được từ `ORM/frontend`, đổi theo mục 5 của 05-frontend
- [x] Dùng ESLint giống backend thay cho oxlint của `ORM`
- [x] Trang: `/dang-nhap`, `/dang-ky`, `/ho-so`, trang không tìm thấy
- [ ] Deploy lên Vercel ngay ở task này để phát hiện sớm lỗi kết nối.
- Xong khi: tải lại trang vẫn còn đăng nhập; token sai thì về trang đăng nhập; mở thẳng `/ho-so` khi chưa đăng nhập thì đăng nhập xong quay lại đúng trang; bản trên Vercel gọi được API thật

**T17. Khách thuê**
- [x] Trang: `/`, `/tim-phong`, `/phong/:id`, `/chuyen-di`
- [x] Test tự động cho phần tính ngày, kiểm tra lịch và chọn API, chạy bằng `npm test` trong `frontend/`
- Xong khi: tìm, đặt, sửa, huỷ và bình luận được từ đầu đến cuối; hai trình duyệt cùng đặt một phòng thì một bên thấy thông báo trùng lịch và ngày vừa kín; ngày hiển thị đúng khi máy đặt múi giờ khác Việt Nam

**T18. Chủ phòng và quản trị**
- [x] Trang: các trang `/cho-thue` và `/quan-tri`
- Xong khi: đăng phòng kèm ảnh rồi thấy ngay trên trang chủ; ảnh lỗi thì phòng không bị tạo hai lần; USER mở `/quan-tri/nguoi-dung` thấy thông báo không đủ quyền

Xong khi, cho cả ba task: `npm run lint` và `npm run build` qua; dùng được ở chiều rộng 375px và trên máy tính; lỗi từng trường của API hiện đúng ô nhập.

### Giai đoạn 6. Nộp bài

**T19. Kiểm tra cuối và video** (N01, N04)
- [ ] Kiểm tra repository public không chứa `.env` hay khoá bí mật, kể cả trong lịch sử commit
- [ ] Video demo: đăng ký, tìm phòng, đặt phòng, **đặt trùng bị chặn**, bình luận, quyền admin, Swagger UI
- Xong khi: mở được cả 3 link trên trình duyệt chưa đăng nhập

## 5. Rủi ro

| Rủi ro | Cách giảm |
|---|---|
| Hết thời gian trước khi xong frontend | Frontend làm sau cùng, đề không bắt buộc. Backend có thể nộp ngay từ sau T15. Cần cắt bớt thì bỏ các trang `/quan-tri` trước |
| Đơn mẫu "sắp tới" trên bản deploy bị quá hạn, vì seed chỉ tạo một lần | Trước khi quay video, tự đặt vài đơn mới |
| Render gói miễn phí ngủ khi không có người dùng, lần gọi đầu rất chậm | Mở trang trước khi quay video và trước khi chấm |
| Mật khẩu admin lộ qua repository public | Lấy từ biến môi trường, không ghi trong seed |
| Prisma tự nâng lên phiên bản mới làm hỏng code | Ghim đúng 7.10.1 |
| `npm audit` báo lỗ hổng trong `effect` và `mysql2` | Hai gói này chỉ thuộc công cụ dòng lệnh của Prisma, server không dùng. Không chạy `npm audit fix --force`, vì lệnh đó nâng Prisma lên bản 8 |
| Tên thư mục dự án có dấu tiếng Việt và ngoặc vuông, một số công cụ hiểu ngoặc vuông là mẫu tìm file | Nếu gặp lỗi lạ, clone repository vào đường dẫn không dấu, ví dụ `D:\Do_AN\airbnb-api` |
| Giáo viên hỏi vì sao khác diagram | Mục 2 của 03-database liệt kê từng thay đổi và lý do |
