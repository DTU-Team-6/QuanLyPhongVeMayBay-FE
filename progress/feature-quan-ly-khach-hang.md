# Tiến độ nhánh quản lý khách hàng

## Task hiện tại

- Kiểm tra số điện thoại, giấy tờ và xem chi tiết giao dịch.
- Nhánh FE: `feature/quan-ly-khach-hang`.
- Cập nhật: 2026-12-15.

## Đã xong

- Bổ sung kiểm tra số quốc tế và loại giấy tờ ở đăng ký, hồ sơ và quản lý khách hàng. Số điện thoại tùy chọn vẫn có thể để trống; loại giấy tờ chỉ dùng ở FE, không lưu vào BE.
- Kiểm tra 12 test chọn lọc và build FE thành công; thử giao diện đăng ký trên trình duyệt với số điện thoại sai, thiếu loại giấy tờ và CCCD sai độ dài. Chưa thử lưu hồ sơ hoặc khách hàng với BE thật.

## Đang dở

- Chi tiết giao dịch: BE hiện có API danh sách nhưng chưa có API trả đầy đủ thông tin chuyến bay và hành khách. Người dùng đồng ý bổ sung BE trên nhánh mới từ nhánh BE hiện tại.
- Các thay đổi khôi phục phiên từ công việc trước còn chưa commit ở `src/context/AuthContext.jsx` và `agents-docs/fe/02-ket-noi-backend.md`, không thuộc commit kiểm tra thông tin.

## Việc tiếp theo

1. Kiểm tra dữ liệu đặt chỗ, quyền sở hữu và thiết kế API chi tiết ở BE.
2. Kết nối màn hình chi tiết giao dịch ở FE, kiểm thử và commit riêng.

## Quyết định đã chốt

- Số điện thoại: dấu `+` và 8–15 chữ số, chữ số đầu khác 0, không có khoảng trắng.
- CMND 9 số, CCCD 12 số hoặc hộ chiếu chữ và số tối đa 20 ký tự; người dùng chọn lại loại giấy tờ khi sửa.
