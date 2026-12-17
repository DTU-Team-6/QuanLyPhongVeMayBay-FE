# Tiến độ nhánh quản lý khách hàng

## Task hiện tại

- Kiểm tra số điện thoại và giấy tờ.
- Nhánh FE: `feature/quan-ly-khach-hang`.
- Cập nhật: 2026-12-17.

## Đã xong

- Kiểm tra số điện thoại Việt Nam hoặc quốc tế và giấy tờ 6–20 chữ/số ở đăng ký, hồ sơ và quản lý khách hàng. Giấy tờ bắt buộc khi đăng ký, tùy chọn ở hồ sơ và quản lý khách hàng.
- Khi khóa khách hàng nhận `CUSTOMER_NOT_FOUND`, hiển thị lỗi và tải lại danh sách. Đã kiểm tra trên trình duyệt với API giả lập.
- Đổi nhãn giấy tờ ở FE thành `CCCD / Hộ chiếu`.
- BE bỏ dấu cách trong số điện thoại trước khi lưu; dữ liệu cũ không tự thay đổi. Các kiểm thử service và controller chọn lọc cùng build BE thành công.
- Kiểm tra 12 test chọn lọc và build FE thành công. Chưa thử lưu hồ sơ hoặc khách hàng với BE thật.

## Đang dở

- Đã bỏ phần chi tiết giao dịch theo yêu cầu của người dùng.
- Các thay đổi khôi phục phiên từ công việc trước còn chưa commit ở `src/context/AuthContext.jsx` và `agents-docs/fe/02-ket-noi-backend.md`, không thuộc commit kiểm tra thông tin.
- Tiếp tục giới hạn nhịp thử lại phiên.

## Việc tiếp theo

1. Kiểm thử lưu hồ sơ và khách hàng với BE thật khi có môi trường phù hợp.

## Quyết định đã chốt

- Số điện thoại: số Việt Nam 10 chữ số bắt đầu bằng `0`, hoặc số quốc tế bắt đầu bằng `+` và 8–15 chữ số; cho phép dấu cách theo quy tắc FE.
- Giấy tờ: 6–20 chữ và số, không chọn loại.
