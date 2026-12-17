# FE – Phạm vi màn hình và quy tắc nghiệp vụ giao diện

## Phạm vi màn hình (theo SRS)

Các nhóm chức năng frontend sẽ có, làm dần theo từng chức năng nhỏ:

- Khách hàng: đăng ký, đăng nhập (kể cả Google/Facebook), tìm chuyến bay, chọn khoang và ghế, nhập hành khách, đặt vé, thanh toán PayPal, xem lịch sử giao dịch, xem tin khuyến mãi.
- Nhân viên/quản trị: quản lý chuyến bay, khách hàng, nhân viên (admin), bán vé tại quầy, báo cáo (doanh thu theo hãng, theo nhân viên, theo thời gian).

Phân quyền hiển thị theo vai trò `ADMIN`, `NHAN_VIEN`, `KHACH_HANG`. Ẩn nút/menu ở giao diện chỉ để tiện dùng, **quyền thật do backend kiểm tra**, không coi frontend là lớp bảo vệ.

## Quy tắc nghiệp vụ liên quan đến giao diện

- Khi khóa tài khoản, chờ BE xác nhận trước khi cập nhật dòng; riêng lỗi 409 `CUSTOMER_ALREADY_INACTIVE` hoặc `EMPLOYEE_ALREADY_INACTIVE` được đồng bộ như tài khoản đã khóa. Các lỗi khác giữ nguyên dòng và hiển thị lỗi. Danh sách nhân viên hiện chỉ gồm tài khoản hoạt động nên bỏ dòng đã khóa; danh sách khách hàng giữ dòng và đánh dấu đã khóa.
- Màn hình đăng ký và đăng nhập gọi API BE qua `authService.js`; đăng nhập cập nhật `AuthContext`, đăng ký chuyển người dùng sang đăng nhập sau khi tạo tài khoản. Không lưu mật khẩu hoặc token vào `localStorage`/`sessionStorage`.
- Sau khi đăng ký hoặc đăng xuất thành công, hiển thị thông báo tại trang đăng nhập; nếu đăng xuất thất bại, hiển thị lỗi và giữ phiên hiện tại.
- Tùy chọn ghi nhớ dùng cookie HttpOnly do BE cấp, không lưu token hoặc mật khẩu ở FE. Không chọn thì cookie là cookie phiên trình duyệt.
- Ở đăng ký, hồ sơ cá nhân và quản lý khách hàng, số điện thoại là số Việt Nam gồm `0` và 9 chữ số hoặc số quốc tế gồm dấu `+` và 8–15 chữ số, chữ số đầu khác 0. Cho phép dấu cách trừ ngay sau dấu `+`, tối đa 20 ký tự; gửi nguyên số đã bỏ khoảng trắng đầu/cuối. Giấy tờ gồm 6–20 chữ và số, không chọn loại; bắt buộc khi đăng ký, tùy chọn ở hồ sơ cá nhân và quản lý khách hàng.
- Đăng nhập Google/Facebook đã nối luồng OAuth; người dùng đã thử đăng nhập thật thành công trên môi trường phát triển. OAuth dùng cookie phiên, không áp dụng lựa chọn ghi nhớ.
- **Không hiển thị `gia_goc` (giá mua từ hãng) cho khách hàng và không đưa lên vé in.** Chỉ màn hình của nhân viên/admin được thấy, và chỉ khi backend trả về.
- Tiền hiển thị đúng định dạng và đơn vị tiền tệ do backend trả (`tien_te`). Không tự tính lại tổng tiền ở frontend rồi gửi lên, tổng tiền do backend tính.
- Khi đặt vé, ghế có thể bị người khác đặt trước. Phải xử lý lỗi "ghế đã bị chiếm" từ backend và cho người dùng chọn lại, không giả định chọn ghế luôn thành công. Backend trả **HTTP 409** với `code` = **`GHE_DA_BI_CHIEM`** trong JSON lỗi (RFC 9457 + `code` + `details`): FE nhận ra đúng `code` này (không đoán theo nội dung `detail`), báo người dùng và tải lại sơ đồ ghế để chọn lại.
- Mật khẩu không bao giờ log ra console hay lưu ở `localStorage`. Token nằm trong cookie HttpOnly, FE không tự lưu token ở `localStorage`/`sessionStorage`.
