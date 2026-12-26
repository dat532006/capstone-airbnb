# 01. Yêu cầu: Capstone Node.js (Airbnb)

Nguồn: file PDF đề bài và [swagger mẫu](https://airbnbnew.cybersoft.edu.vn/swagger). Các mã (P1, BR05, D3...) được dùng chung trong cả 5 tài liệu.

| Tài liệu | Nội dung |
|---|---|
| 01-requirements | Yêu cầu, quyết định thiết kế, quy tắc nghiệp vụ |
| [02-api-contract](02-api-contract.md) | Chi tiết 36 API theo swagger và 3 API thêm |
| [03-database](03-database.md) | Bảng, quan hệ, schema Prisma |
| [04-task-plan](04-task-plan.md) | Thứ tự làm việc và tiêu chí hoàn thành |
| [05-frontend](05-frontend.md) | Sơ đồ kiến trúc FE-BE-DB, các trang, bố cục màn hình |

## 1. Đề bài yêu cầu gì

### 1.1. Chức năng

Viết đủ 36 API theo swagger mẫu.

| Nhóm | Mã | Số API | Đường dẫn |
|---|---|---|---|
| Đăng ký, đăng nhập | A1, A2 | 2 | `/api/auth` |
| Người dùng | U1 đến U8 | 8 | `/api/users` |
| Vị trí | V1 đến V7 | 7 | `/api/vi-tri` |
| Phòng thuê | P1 đến P8 | 8 | `/api/phong-thue` |
| Đặt phòng | B1 đến B6 | 6 | `/api/dat-phong` |
| Bình luận | C1 đến C5 | 5 | `/api/binh-luan` |

Đề cho phép bỏ header `tokenCybersoft` và các thông tin không khớp swagger.

### 1.2. Bài nộp và tiêu chí chấm

| Mã | Yêu cầu | Đáp ứng bằng |
|---|---|---|
| N01 | Link GitHub chứa source code | Repository public |
| N02 | Deploy dự án | Backend trên Render, database trên Neon, frontend trên Vercel |
| N03 | Đặc tả API bằng Postman, Excel hoặc Word | Postman collection trong `postman/`, thêm Swagger UI |
| N04 | Video demo trên YouTube | Quay sau khi deploy |
| N05 | Quản lý code bằng GitHub | Mỗi task một nhánh và một pull request |
| N06 | Phân chia task, dùng Trello hoặc Excel | Mỗi task trong 04-task-plan là một thẻ Trello |
| N07 | Clean code | Mục 5 |
| N08 | Kiến thức mở rộng, tính năng ngoài yêu cầu | Mục 1.3 |

### 1.3. Phần làm thêm

| Mã | Nội dung | Lý do |
|---|---|---|
| E1 | `GET /api/phong-thue/tim-phong-trong` | Người dùng cần biết phòng nào còn trống theo ngày; swagger chỉ có tìm theo tên và vị trí |
| E2 | Chỉ khách đã ở mới được bình luận (BR17) | Đánh giá có giá trị thật |
| E3 | Chống đặt trùng ngay trong database (BR13) | Đúng cả khi nhiều người đặt cùng lúc |
| E4 | Frontend React trong `frontend/` | Đề không yêu cầu; giúp demo dễ hiểu hơn. Làm sau cùng |
| E5 | `GET /api/dat-phong/lay-theo-phong/{MaPhong}` | Chủ phòng cần xem ai đặt phòng mình; swagger không có cách nào |
| E6 | `GET /api/phong-thue/{id}/lich-da-dat` | Khách biết ngày nào đã kín trước khi bấm đặt |

## 2. Quyết định thiết kế

### 2.1. Quyết định chính

| # | Vấn đề | Quyết định |
|---|---|---|
| D1 | Swagger không khai báo token cho API đặt phòng và hầu hết `/users` | Giữ nguyên đường dẫn, nhưng bắt buộc token trừ các API xem công khai |
| D2 | Client tự gửi được `role`, `maNguoiDung`, `maNguoiBinhLuan` | Lấy người dùng từ token. Chỉ admin được đặt hoặc đổi `role` |
| D3 | Ai được sửa phòng | Chủ phòng hoặc admin |
| D4 | Kiểu dữ liệu ngày đặt phòng | `DATE`, tính theo đêm |
| D5 | Xoá phòng đã có đơn đặt | Chặn, trả 409 |
| D6 | Nơi lưu ảnh | Cloudinary, vì Render gói miễn phí mất file khi khởi động lại |
| D7 | Tính năng thêm | E1 và E2 |
| D15 | Màn hình cần dữ liệu mà swagger không có | Thêm E5, E6. DatPhong trả kèm tóm tắt phòng và người đặt |

### 2.2. Quyết định chi tiết

Đây là các điểm swagger hoặc diagram để ngỏ. Chúng nhỏ hơn D1 đến D7 nhưng ảnh hưởng tới cách làm.

| # | Vấn đề | Quyết định | Lý do |
|---|---|---|---|
| D8 | U8 tải avatar lên nhưng diagram không có cột để lưu | Thêm cột `avatar` | Không có cột thì API không có tác dụng |
| D9 | Body của phòng và vị trí có `hinhAnh` | Bỏ qua, chỉ đổi ảnh qua P8 và V7 | Ảnh luôn đi qua bước kiểm tra file, và không trỏ tới link lạ |
| D10 | Xoá các dữ liệu khác đang được dùng (vị trí có phòng, người dùng có phòng, đơn đặt hoặc bình luận) | Chặn, trả 409 | Cùng cách xử lý với D5, không mất dữ liệu ngoài ý muốn |
| D11 | Sửa hoặc huỷ đơn đặt | Người đặt sửa và huỷ, chủ phòng huỷ: chỉ khi chưa tới ngày đến. Admin huỷ được mọi đơn | Giữ đúng lịch sử, nhưng luôn có người gỡ được đơn phá phòng |
| D12 | Đơn vị của `giaTien` | VND cho một đêm, số nguyên | Swagger không ghi đơn vị |
| D13 | Người chấm không có tài khoản Cloudinary | Biến `IMAGE_STORAGE` nhận `cloudinary` hoặc `local`. Máy cá nhân và test dùng `local` | Chạy được dự án mà không cần tài khoản ngoài |
| D14 | Cấu trúc dữ liệu trả về | Theo mục 1 của 02-api-contract | Swagger mẫu không mô tả dữ liệu trả về |
| D16 | Nơi frontend lưu token | `localStorage` | Đơn giản và giữ được phiên khi tải lại trang. Đổi lại, mã độc chạy được trên trang sẽ đọc được token; giảm rủi ro bằng token hết hạn sau 1 ngày và không chèn HTML thô |
| D17 | Thư viện cho frontend | Chỉ React và React Router; CSS tự viết | Giống dự án `ORM`, ít thứ phải học và giải thích |
| D18 | Trang "Phòng của tôi" | Frontend lọc P1 theo `nguoiTao.id`, không thêm API | Dữ liệu demo nhỏ. Nếu có hàng nghìn phòng thì cần API riêng |
| D19 | Một đơn có thể khoá phòng quá lâu | Tối đa 30 đêm mỗi đơn, ngày đến trong vòng 365 ngày tới | Không giới hạn thì một người đặt được phòng tới 100 năm |
| D20 | Đánh giá có thể bị thao túng | Mỗi người một bình luận cho mỗi phòng, chủ phòng không bình luận phòng của mình | Điểm trung bình mới có ý nghĩa |
| D21 | Giá thay đổi sau khi đặt | Lưu giá một đêm vào đơn lúc đặt | Đổi giá phòng không làm đổi tiền của đơn cũ |

## 3. Vai trò và quyền

| Vai trò | Là ai |
|---|---|
| Khách | Chưa đăng nhập |
| USER | Đã đăng nhập. Vừa đặt phòng, vừa đăng phòng cho thuê được |
| ADMIN | Quản trị. Tài khoản đầu tiên do seed tạo |

"Chủ" là người tạo ra dữ liệu: chủ phòng, người đặt, người viết bình luận.

| Việc | Khách | USER | Chủ | ADMIN |
|---|---|---|---|---|
| Xem vị trí, phòng, bình luận | Có | Có | Có | Có |
| Thêm phòng | | Có | | Có |
| Sửa, xoá phòng, đổi ảnh phòng | | | Có | Có |
| Đặt phòng | | Có | | Có |
| Xem các ngày đã kín của phòng | Có | Có | Có | Có |
| Xem một đơn đặt | | | Người đặt, chủ phòng | Có |
| Xem các đơn của một phòng | | | Chủ phòng | Có |
| Sửa đơn đặt | | | Người đặt | Có |
| Huỷ đơn đặt | | | Người đặt, chủ phòng | Có |
| Viết bình luận | | Nếu đã ở | Chủ phòng không được | Nếu đã ở |
| Sửa bình luận | | | Có | |
| Xoá bình luận | | | Có | Có |
| Xem, sửa hồ sơ | | | Của mình | Có |
| Xem danh sách, thêm, xoá người dùng | | | | Có |
| Thêm, sửa, xoá vị trí | | | | Có |
| Xem mọi đơn đặt | | | | Có |

## 4. Quy tắc nghiệp vụ

**Tài khoản**
- BR01. Email là duy nhất, được bỏ khoảng trắng hai đầu và chuyển thành chữ thường trước khi lưu và khi đăng nhập.
- BR02. Mật khẩu được băm bằng bcrypt. Không API nào trả về mật khẩu.
- BR03. Sai email và sai mật khẩu trả cùng một thông báo.
- BR04. Đăng ký luôn tạo tài khoản USER, kể cả khi client gửi `role: "ADMIN"`.
- BR05. Vai trò được đọc từ database ở mỗi request, không lưu trong token. Nhờ vậy việc hạ quyền có hiệu lực ngay.
- BR06. Admin không được tự xoá hoặc tự hạ quyền chính mình, để không tự khoá mình khỏi hệ thống.

**Phòng và vị trí**
- BR07. Người tạo phòng là người trong token và không đổi được.
- BR08. Tìm kiếm không phân biệt hoa thường và dấu: "da lat" tìm được "Đà Lạt". Ký tự `%` và `_` được tìm như chữ thường.
- BR09. Loại ảnh được nhận biết bằng nội dung file, không tin `mimetype` hay phần mở rộng. Nhận JPG, PNG, WEBP, tối đa 5MB.
- BR10. Mỗi phòng, vị trí và người dùng có một ảnh. Ảnh mới thay ảnh cũ.

**Đặt phòng**
- BR11. `ngayDen` không ở quá khứ, tính theo giờ Việt Nam. `ngayDi` phải sau `ngayDen`. Mỗi đơn tối đa 30 đêm và `ngayDen` không quá 365 ngày kể từ hôm nay (D19).
- BR12. `soLuongKhach` từ 1 tới sức chứa của phòng (`khach`).
- BR13. Hai đơn của cùng một phòng không được trùng đêm. Khách mới đến đúng ngày khách cũ đi là hợp lệ. Database đảm bảo quy tắc này. Code khoá phòng trước khi ghi để tránh deadlock, và đổi lỗi trùng lịch thành 409.
- BR14. Sửa đơn đặt cũng phải theo BR11, BR12 và BR13.
- BR15. Đơn đã tới ngày đến thì không ai sửa được, và chỉ admin huỷ được (D11). Huỷ là xoá đơn, vì swagger dùng `DELETE` và không có trạng thái đơn.
- BR19. Đơn lưu `giaTien` một đêm của phòng tại lúc đặt (D21). Sửa ngày hoặc số khách thì giữ giá cũ; đổi sang phòng khác thì lấy giá hiện tại của phòng mới.
- BR20. Chủ phòng được đặt phòng của chính mình để khoá ngày.

**Bình luận**
- BR16. `noiDung` từ 1 đến 1000 ký tự sau khi bỏ khoảng trắng, `saoBinhLuan` là số nguyên từ 1 đến 5. `ngayBinhLuan` do server đặt.
- BR17. Người viết phải có ít nhất một đơn của phòng đó với `ngayDi` từ hôm nay trở về trước, và không phải chủ phòng (D20).
- BR21. Mỗi người chỉ có một bình luận cho mỗi phòng. Muốn đổi thì sửa bình luận cũ. Database đảm bảo quy tắc này.
- BR18. Khi sửa bình luận chỉ đổi được nội dung và số sao, không chuyển sang phòng khác.

## 5. Quy ước clean code

| Quy định của đề | Áp dụng |
|---|---|
| Biến và hàm camelCase | `maPhong`, `createBooking` |
| Lớp PascalCase | `AppError`, model Prisma `Phong`, `DatPhong` |
| Chia chuẩn thư mục | Mỗi module có router, controller, service, schema. Tên file kebab-case: `phong-thue.service.js` |
| Hàm nhỏ, một việc, ít đối số | Trên 3 đối số thì gom vào một object |
| Comment khi cần | Chỉ giải thích lý do của logic phức tạp. Không để lại code đã tắt |
| Không thừa biến | ESLint `no-unused-vars` là lỗi, không phải cảnh báo |
| Không lặp code | Phân trang, kiểm tra dữ liệu, upload và kiểm tra quyền dùng chung |

- Tên theo nghiệp vụ của swagger (`maPhong`, `ngayDen`) giữ tiếng Việt không dấu. Tên hàm và phần kỹ thuật dùng tiếng Anh.
- Cột database dùng snake_case theo diagram và được nối sang camelCase bằng `@map`. Vì vậy code JavaScript không có tên snake_case.
- Code lấy từ dự án `ORM` cũ phải đổi tên biến như `nguoi_dung_id` trước khi dùng.

## 6. Công nghệ

| Phần | Chọn | Ghi chú |
|---|---|---|
| Runtime | Node.js 24, JavaScript ES Modules | |
| Framework | Express 5 | Tự bắt lỗi của hàm async |
| ORM | Prisma 7.10.1, ghim đúng phiên bản | Đã thử với ràng buộc chống đặt trùng |
| Database | PostgreSQL 17 | Máy cá nhân dùng Docker Compose, deploy dùng Neon |
| Xác thực | jsonwebtoken, bcryptjs | |
| Kiểm tra dữ liệu | zod 4 | |
| Upload | multer, cloudinary | |
| Bảo mật HTTP | helmet, cors | |
| Tài liệu API | swagger-ui-express, Postman | |
| Kiểm tra code | ESLint, `node:test` | |
| Frontend | React 19, Vite, React Router | |

## 7. Không làm

Thanh toán, nhắn tin, thông báo, quên mật khẩu, refresh token, nhiều ảnh cho một phòng, giới hạn số lần đăng nhập sai.

Hạn chế đã biết:
- Phòng còn đơn đặt, kể cả đơn đã ở xong, thì không xoá được (D5). Dự án chưa có trạng thái "ngừng cho thuê".
- Chủ phòng chỉ thấy tên và avatar của khách, chưa có cách liên hệ.
- Khi chủ phòng hoặc admin huỷ đơn, đơn biến mất khỏi "Chuyến đi của tôi" mà khách không được báo.
- Chủ phòng giảm sức chứa thì các đơn đã đặt vẫn giữ nguyên, kể cả khi số khách của đơn nhiều hơn sức chứa mới.
- Hai admin hạ quyền lẫn nhau đúng cùng lúc thì có thể không còn admin nào, và phải sửa trực tiếp trong database.
