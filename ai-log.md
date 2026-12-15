# Nhật ký giao việc — Session 07, Bài 02: Việc nào cần viết spec

- Họ tên: Trần Đăng Việt
- Lớp: CNTT1
- Ngày làm: 15/12/2026

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 (Thử nghiệm bản nháp — Việc 2: Có cần spec) | Cho đặt phòng hộ đồng nghiệp. | Chỉ thêm ô nhập `Người đặt` (`owner`) trong `BookingForm.jsx` để sửa tên tự do, không thêm cột `booked_by` trong `bookings` và không đổi màn `MyBookings.jsx`. | Kiểm diff và thử đặt hộ cho `Hà`: trong bảng `bookings` mất hoàn toàn vết `Nam` đặt hộ, lịch không hiện ở màn "Lịch của tôi" của `Nam` (`?owner=Nam`), xác nhận việc này phải viết spec trước. (Không giữ vào sản phẩm.) |
| 2 (Sản phẩm chính `ex02/app` — Việc 3: Không cần spec) | Thêm lời nhắn "Đang lưu..." khi bấm Đặt phòng trong `ex02/app/src/BookingForm.jsx`, khóa nút trong lúc đang gửi yêu cầu để tránh bấm đúp, sau đó hiện kết quả như cũ. | Thêm state `submitting` trong `src/BookingForm.jsx`, đặt `message = 'Đang lưu...'` và `disabled={submitting}` khi gửi `POST /api/bookings`, khôi phục trong `finally`. | Chạy `npm run build` thành công không lỗi, chạy server + web bấm đặt phòng thấy trạng thái lưu và thông báo `"Đã đặt phòng"` / lỗi hoạt động đúng, không đụng CSDL hay API. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Phân loại 8 việc trong `ex02/docs/backlog.md` | 4 việc **Không** cần spec (1, 3, 5, 7) và 4 việc **Có** cần spec (2, 4, 6, 8) — chi tiết trong `docs/spec-decision.md` | Áp dụng đúng quy tắc: chỉ viết spec khi có từ 2 cách làm hợp lý và chọn sai khó sửa sau (ảnh hưởng lược đồ DB, quyền hạn, lịch sử hoặc quy trình duyệt) |
| Giữ kết quả vào sản phẩm `ex02/app` | Chỉ giữ Việc 3 (Không cần spec), loại bỏ bản nháp Việc 2 | Việc 2 thiếu spec nên agent tự đoán làm mất vết người đặt hộ; Việc 3 rõ ràng, an toàn và không ảnh hưởng dữ liệu |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Khi giao thẳng Việc 2 ("Cho đặt phòng hộ đồng nghiệp") không có spec, agent tự đoán chỉ cho sửa ô `owner` trực tiếp thay vì lưu thêm cột `booked_by` cho người đặt hộ.
- Phát hiện bằng cách nào: Đọc diff của bản nháp (`server/db.js` không đổi) và kiểm tra thực tế khi Nam đặt hộ cho Hà thì lịch không còn hiện ở `GET /api/bookings?owner=Nam` và không lưu vết người đặt hộ.
- Đã xử lý và kiểm lại ra sao: Ghi nhận làm bằng chứng cho bảng phân loại trong `docs/spec-decision.md`, không đưa bản nháp vào `ex02/app`; chỉ giữ thay đổi của Việc 3 trong `ex02/app` và chạy `npm run build` kiểm chứng sạch.
