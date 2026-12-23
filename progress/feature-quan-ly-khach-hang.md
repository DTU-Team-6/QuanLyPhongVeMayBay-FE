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
- Khi kiểm tra phiên gặp lỗi mạng, FE thử lại với khoảng chờ tăng dần 5–60 giây và tạm dừng khi tab ẩn. Đã kiểm tra bằng trình duyệt với API và đồng hồ giả lập: nhịp chờ, chuyển tab, phục hồi, lỗi máy chủ và đăng xuất từ tab khác.
- Kiểm tra 12 test chọn lọc và build FE thành công. Chưa thử lưu hồ sơ hoặc khách hàng với BE thật.

## Đang dở

- Đã bỏ phần chi tiết giao dịch theo yêu cầu của người dùng.

## Việc tiếp theo

1. Kiểm thử lưu hồ sơ và khách hàng với BE thật khi có môi trường phù hợp.

## Quyết định đã chốt

- Số điện thoại: số Việt Nam 10 chữ số bắt đầu bằng `0`, hoặc số quốc tế bắt đầu bằng `+` và 8–15 chữ số; cho phép dấu cách theo quy tắc FE.
- Giấy tờ: 6–20 chữ và số, không chọn loại.
