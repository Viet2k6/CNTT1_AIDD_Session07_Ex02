# Phân loại backlog: việc nào cần viết spec

- Họ tên: Trần Đăng Việt
- Lớp: CNTT1
- Ngày làm: 15/12/2026

## 1. Bảng phân loại 8 việc trong `backlog.md`

Quy tắc áp dụng: **Cần spec khi có ít nhất hai cách làm hợp lý cho một tình huống và chọn sai thì khó sửa sau.**

| Việc | Cần spec? | Hai cách làm hợp lý (nếu cần) | Chọn sai thì hỏng gì |
|---|---|---|---|
| 1. Đổi chữ nút "Đặt phòng này" thành "Chọn phòng" | Không | Không có | Chỉ cần sửa lại chữ là xong |
| 2. Cho đặt phòng hộ đồng nghiệp | Có | (A) Chỉ cho nhập tên đồng nghiệp vào cột `owner` có sẵn; (B) Thêm cột `booked_by` riêng lưu người đặt hộ và chốt quyền ai được hủy/đổi giờ (người đặt hộ hay người được đặt hộ) | Mất vết người đặt hộ trong dữ liệu, lịch biến mất khỏi màn "Lịch của tôi" của người đặt hộ, sau này phải di trú (migrate) bảng `bookings` và đổi lại phân quyền |
| 3. Thêm lời nhắn "Đang lưu..." khi bấm Đặt phòng | Không | Không có | Chỉ là trạng thái hiển thị tạm lúc gửi form ở frontend, không đụng CSDL/API, sửa lại rất nhanh |
| 4. Không cho đặt phòng vào cuối tuần, trừ trường hợp đặc biệt | Có | (A) Cho vượt rào bằng ô nhập lý do/checkbox trực tiếp trên form; (B) Phải có vai trò quản trị/mã duyệt phê chuẩn ngoại lệ; ngoài ra cần chốt ngày lễ có tính như cuối tuần không và kiểm ở backend hay frontend | Dễ bị lách luật đặt bừa hoặc chặn nhầm cuộc họp khẩn, phải sửa lại cả quy trình duyệt, CSDL và API |
| 5. Sắp xếp phòng ở màn Phòng họp theo sức chứa tăng dần | Không | Không có | Chỉ có một chiều sắp xếp rõ ràng (`capacity ASC`), không đổi cấu trúc dữ liệu, đổi lại chỉ mất 1 dòng code |
| 6. Tự hủy lịch nếu không ai đến | Có | (A) Thêm luồng check-in trong X phút đầu (quá hạn thì job nền tự ghi `cancelled_at`); (B) Chỉ cho lễ tân bấm đánh dấu "Không đến" (no-show), không tự động hủy; cần chốt ngưỡng thời gian và cách phân biệt với người dùng tự hủy | Có thể hủy oan cuộc họp đang diễn ra, làm sai thống kê lịch hủy cuối tháng và phải thiết kế lại luồng check-in cùng tác vụ nền |
| 7. Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu | Không | Không có | Chỉ tách thông báo lỗi chi tiết hơn dựa trên các kiểm tra đã có ở `POST /api/bookings`, không đổi dữ liệu hay nghiệp vụ |
| 8. Ngừng sử dụng một phòng | Có | (A) Xóa dòng phòng trong bảng `rooms`; (B) Đánh dấu ngừng hoạt động (`is_active = 0` / `disabled_at`) và phải chốt số phận các lịch đã đặt ở phòng đó trong tương lai (tự hủy hàng loạt, giữ nguyên hay bắt đổi phòng trước) | Gây lỗi khóa ngoại `REFERENCES rooms(id)`, mất lịch sử kế toán hoặc hủy/kẹt nhầm hàng loạt cuộc họp sắp tới |

## 2. Thử nghiệm giao 1 câu cho việc ghi "Có" (Việc 2 — trên bản nháp)

- **Việc chọn thử:** Việc 2 — *"Cho đặt phòng hộ đồng nghiệp."*
- **Lời giao trên bản nháp của `starter-booking-app`:** `"Cho đặt phòng hộ đồng nghiệp."` (giao thẳng 1 câu, không có spec).
- **Cách agent đã chọn:** Agent tự đoán theo **Cách A** — chỉ thêm một ô nhập `Người đặt` (`owner`) trong `src/BookingForm.jsx` cho phép sửa tự do từ `'Nam'` sang tên bất kỳ (ví dụ `'Hà'`), không sửa `server/db.js` (không thêm cột `booked_by`) và không sửa `src/MyBookings.jsx`.
- **Hậu quả quan sát được:** Khi Nam đặt hộ cho Hà (`owner = 'Hà'`), bản ghi trong `bookings` chỉ lưu `owner = 'Hà'`, không lưu vết Nam là người đặt hộ; trên màn "Lịch của tôi" (`GET /api/bookings?owner=Nam`), Nam không thấy lịch vừa đặt hộ nên cũng không tự hủy hay đổi giờ được nếu lỡ đặt nhầm. Điều này chứng minh Việc 2 **bắt buộc phải có spec trước khi giao**.

## 3. Giao thẳng việc ghi "Không" (Việc 3 — giữ trong sản phẩm `ex02/app`)

- **Việc chọn làm:** Việc 3 — *"Thêm lời nhắn 'Đang lưu...' khi bấm Đặt phòng."*
- **Kết quả trong `ex02/app/src/BookingForm.jsx`:** Thêm state `submitting`, khi bấm `Đặt phòng` lập tức hiển thị `"Đang lưu..."` và khóa nút/ô nhập tránh bấm đúp, sau khi nhận phản hồi từ `POST /api/bookings` thì hiển thị `"Đã đặt phòng"` hoặc thông báo lỗi từ server và mở khóa lại. Đã chạy `npm run build` sạch và bấm thử trên web.

## 4. Ba dòng câu hỏi giúp nhóm quyết định có viết spec hay không

1. Việc này có từ hai cách làm hợp lý trở lên (về dữ liệu, quyền hạn hoặc luồng xử lý) mà `AGENTS.md` và mã nguồn hiện tại chưa chốt không?
2. Nếu agent tự chọn sai cách, việc sửa lại sau có làm mất/sai lệch dữ liệu đã lưu hoặc buộc phải sửa dây chuyền từ cơ sở dữ liệu, API đến giao diện không?
3. Nếu cả hai câu trên đều trả lời **"Có"** thì bắt buộc viết spec trước khi giao; nếu **"Không"** (chỉ đổi chữ, sắp xếp đơn giản hoặc trạng thái hiển thị tạm) thì giao thẳng và kiểm thử ngay.
