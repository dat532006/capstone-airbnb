# Capstone Airbnb

API đặt phòng kiểu Airbnb, viết theo [swagger mẫu](https://airbnbnew.cybersoft.edu.vn/swagger) của CyberSoft: 36 API theo đề bài và 3 API thêm (tìm phòng trống, lịch đã đặt, đơn đặt theo phòng).

**Công nghệ:** Node.js, Express 5, Prisma 7, PostgreSQL 17, JWT, Cloudinary. Giao diện dùng React 19 và Vite.

## Điểm chính

- **Không đặt trùng lịch.** PostgreSQL chặn hai đơn trùng ngày của cùng một phòng, kể cả khi nhiều người đặt cùng lúc.
- **Giữ giá lúc đặt.** Chủ phòng đổi giá không làm đổi các đơn cũ.
- **Chỉ người đã ở mới được bình luận**, mỗi người một lần cho mỗi phòng.
- **Phân quyền** theo admin, chủ phòng, người đặt và người viết bình luận.
- **Tìm kiếm không cần gõ dấu**, có phân trang.

## Chạy trên máy

Cần có [Node.js](https://nodejs.org) 24 (hoặc từ 22.12) và [Docker Desktop](https://www.docker.com/products/docker-desktop/) đang mở. Các lệnh dưới đây dùng PowerShell.

**1. Tải mã nguồn và cài thư viện**

```powershell
git clone https://github.com/dat532006/capstone-airbnb.git
cd capstone-airbnb
npm ci
```

**2. Tạo file `.env`**

```powershell
Copy-Item .env.example .env
```

Mở `.env` và điền `ADMIN_PASSWORD` (ít nhất 6 ký tự). Các giá trị còn lại dùng được ngay. Nếu cổng 5433 đã có chương trình khác dùng thì đổi cả `DB_PORT` và `DATABASE_URL`.

**3. Tạo database và dữ liệu mẫu**

```powershell
npm run db:up
npm run db:generate
npm run db:deploy
npm run db:seed
```

**4. Chạy server**

```powershell
npm run dev
```

Mở <http://localhost:3000/swagger> để xem và gọi thử các API.

**5. Chạy giao diện**

Mở thêm một cửa sổ PowerShell trong thư mục dự án:

```powershell
cd frontend
npm ci
npm run dev
```

Mở <http://localhost:5173>. Nếu server không chạy ở cổng 3000 thì chép `frontend/.env.example` thành `frontend/.env` và sửa địa chỉ.

### Tài khoản có sẵn

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `ADMIN_EMAIL` trong `.env` | `ADMIN_PASSWORD` trong `.env` |
| Người dùng | `an@example.com`, `binh@example.com`, `chi@example.com` | `MatKhauMau123` |

Seed không đổi mật khẩu của admin đã có. Muốn đổi thì xoá tài khoản đó rồi chạy lại `npm run db:seed`.

### Gọi API cần đăng nhập

Gọi `POST /api/auth/signin`, lấy `content.token` rồi gửi trong header `token` (không có tiền tố `Bearer`). Trên Swagger UI, dán token vào nút **Authorize**.

## Kiểm tra

Test dùng database riêng, không đụng tới dữ liệu ở trên. Chỉ cần chuẩn bị một lần:

```powershell
Copy-Item .env.test.example .env.test
npm run test:migrate
```

Nếu đã đổi cổng database ở bước 2 thì sửa cả `.env.test`. Sau đó:

```powershell
npm test
npm run lint
```

### Postman

Nhập file [`postman/capstone-airbnb.postman_collection.json`](postman/capstone-airbnb.postman_collection.json), điền `adminEmail` và `adminPassword` ở tab **Variables**, rồi chạy cả collection từ trên xuống. Token được tự lưu, và dữ liệu thử được xoá ở cuối. Với các request upload, nếu Postman báo không thấy file thì chọn lại `postman/sample-image.png`.

Chạy bằng dòng lệnh khi server đang mở, thay `MAT_KHAU_ADMIN` bằng mật khẩu trong `.env`:

```powershell
npx newman run postman/capstone-airbnb.postman_collection.json --working-dir postman --env-var "adminPassword=MAT_KHAU_ADMIN"
```

## Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `PORT` | Cổng của server, mặc định 3000 |
| `DB_PORT` | Cổng của PostgreSQL trong Docker, chỉ dùng trên máy cá nhân |
| `DATABASE_URL` | Địa chỉ PostgreSQL |
| `JWT_SECRET` | Khoá ký token, ít nhất 32 ký tự. Phải đổi khi deploy |
| `JWT_EXPIRES_IN` | Thời hạn token, bắt buộc có đơn vị, ví dụ `1d` |
| `IMAGE_STORAGE` | `local` lưu ảnh trên máy, `cloudinary` lưu trên Cloudinary |
| `UPLOAD_DIR` | Thư mục ảnh khi dùng `local` |
| `CLOUDINARY_URL`, `CLOUDINARY_FOLDER` | Tài khoản và thư mục khi dùng `cloudinary` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Tài khoản admin do seed tạo |

## Deploy lên Render

Cấu hình nằm trong [`render.yaml`](render.yaml). Migration và dữ liệu mẫu tự chạy ở mỗi lần build.

1. Tạo project PostgreSQL 17 trên [Neon](https://neon.com) và chép connection string loại **direct** (không có `-pooler`).
2. Trên [Render](https://render.com), chọn **New > Blueprint** và chọn repository này.
3. Nhập `DATABASE_URL`, `ADMIN_EMAIL` và `ADMIN_PASSWORD`. `JWT_SECRET` được Render tự tạo.
4. Khi build xong, mở `https://<tên-service>.onrender.com/swagger`.

Gói miễn phí của Render xoá các file trên ổ đĩa mỗi khi khởi động lại, nên ảnh upload sẽ mất. Để giữ ảnh, tạo tài khoản [Cloudinary](https://cloudinary.com) rồi vào tab **Environment** của service, thêm `CLOUDINARY_URL` và đổi `IMAGE_STORAGE` thành `cloudinary`. Khi đó cũng sửa `IMAGE_STORAGE` trong `render.yaml`, nếu không lần đồng bộ sau sẽ đổi lại thành `local`.

## Deploy giao diện lên Vercel

Làm sau khi đã có địa chỉ của Render.

1. Trên [Vercel](https://vercel.com), chọn **Add New > Project** và chọn repository này.
2. Đặt **Root Directory** là `frontend`.
3. Thêm biến `VITE_API_ORIGIN` là địa chỉ Render, không có `/api` ở cuối, ví dụ `https://<tên-service>.onrender.com`.
4. Bấm **Deploy**. Đổi biến này về sau thì phải deploy lại, vì nó được đọc lúc build.

## Cấu trúc thư mục

```
prisma/            schema, migration và dữ liệu mẫu
src/
  app.js           khai báo middleware và router
  server.js        mở cổng
  common/          phần dùng chung: env, prisma, validator, lưu ảnh...
  middlewares/     xác thực, kiểm tra dữ liệu, nhận ảnh, xử lý lỗi
  modules/         mỗi thư mục là một nhóm API: router, schema, controller, service
  swagger/         tài liệu OpenAPI
tests/             test tự động
postman/           collection Postman
frontend/          giao diện React
docs/              tài liệu thiết kế
```

Mỗi request đi theo thứ tự: router → middleware → controller → service → Prisma.

## Tài liệu thiết kế

- [Yêu cầu và quy tắc nghiệp vụ](docs/01-requirements.md)
- [API contract](docs/02-api-contract.md)
- [Database](docs/03-database.md)
- [Kế hoạch công việc](docs/04-task-plan.md)
- [Frontend](docs/05-frontend.md)
