# Tiến độ nhánh feature/hoan-thien-dat-ve-thanh-toan-tin-tuc (FE)

## Task hiện tại

- Sửa 4 lỗi đã thống nhất; FE phụ trách phần giao diện.
- Nhánh: `feature/hoan-thien-dat-ve-thanh-toan-tin-tuc`
- Cập nhật lần cuối: 2026-12-01, agent Codex

## Đã commit

- Mục 2 – thêm bước xác nhận khi hủy đơn đặt chỗ ở màn hình thanh toán: đã commit
  `d571d5e` (`feat(payment): them buoc xac nhan truoc khi huy dat cho`).
- Mục 4 – thống nhất giới hạn số khách giữa FE và BE: đã commit `5432b55`
  (`fix(booking): thong nhat gioi han so khach voi Backend`).
  - Nguồn chuẩn là BE (`DatChoService.create` + `BookingRequest`): người lớn tối
    thiểu 1, em bé không vượt quá người lớn, tổng (người lớn + trẻ em + em bé)
    tối đa 9 trong một lần đặt.
  - Trước đây FE để mỗi loại tối đa 9 độc lập nên tổng có thể vượt 9 rồi bị BE
    từ chối; sidebar trang kết quả còn không tính em bé vào tổng.
  - Thêm `src/utils/passengerRules.js`: hằng số `MIN_NGUOI_LON`, `MAX_TONG_KHACH`
    và hàm `tinhGioiHanKhach`/`tongSoKhach` để các bộ chọn khách dùng chung quy
    tắc. Kèm `src/utils/passengerRules.test.js` (node:test).
  - `FlightSearchForm.jsx` (trang chủ) và `FlightSearchSidebar.jsx` (trang kết
    quả): nút tăng/giảm dùng `tinhGioiHanKhach`; chặn tổng > 9 và em bé > người
    lớn; hiển thị dòng "Tối đa 9 khách mỗi lần đặt" khi chạm trần.
  - `FlightSearchPage.jsx`: truyền thêm `soEmBe` vào `defaultParams` của sidebar
    để tính tổng đúng.

## Đang dở

- Không còn. Hai mục thuộc FE (mục 2 và mục 4) đã commit xong.
- Mục 1 (thanh toán giả lập) và mục 3 (ảnh tin tức > 1 MB) là phần BE, xem repo
  `QuanLyPhongVeMayBay-BE` cùng tên nhánh.

## Việc tiếp theo (theo thứ tự)

1. Đẩy nhánh FE lên origin và mở PR vào `develop`.
2. Trước khi mở PR nhớ `git rm` file tiến độ của nhánh.

## Quyết định đã chốt và lưu ý

- Hộp thoại xác nhận theo mẫu `alertdialog` dùng chung (giống
  `EmployeeDeleteDialog`, `NewsDeleteDialog`).
- Xác nhận thanh toán vẫn do BE làm; FE chỉ thêm bước xác nhận cho thao tác hủy.
- Giới hạn số khách: BE là nguồn chuẩn (tổng tối đa 9, em bé không quá người lớn,
  người lớn tối thiểu 1). FE dùng chung `src/utils/passengerRules.js`, không viết
  cứng số 9 rải rác trong từng component nữa.

## Kết quả chạy thật

- Mục 2: `vite build` thành công; `node --test "src/**/*.test.js"` 29/29 pass.
- Mục 4 (2026-12-01): `node --test "src/**/*.test.js"` 34/34 pass (thêm 5 test cho
  `passengerRules`); `npm run build` thành công, 142 modules, chỉ còn cảnh báo kích
  thước chunk có sẵn.
- Xác minh lại 2026-12-01 (sau khi mục 4 đã commit): `node --test` 34/34 pass;
  `npm run build` thành công (142 modules).

## Cập nhật 2026-12-10

- Link thanh toán chỉ dùng cho đúng đơn và phương thức đang chọn. Phản hồi cũ bị bỏ qua nếu khách đổi lựa chọn trong khi chờ API.
- Trang kết quả VNPay hiển thị trạng thái chờ IPN, tự kiểm tra lại trong thời gian ngắn và có nút kiểm tra thủ công.
- Dashboard hiển thị mục không tải được và cho thử lại. Số 0 chỉ hiển thị khi API trả về giá trị 0.
- `npm run build` thành công, `npm test` đạt 34/34. Kiểm tra trình duyệt với API mô phỏng đạt cả ba luồng trên.

### Rà lại luồng thanh toán và hủy đơn

- Trang kết quả hiển thị đúng PayPal hoặc VNPay và kiểm tra lại khi cổng đang xử lý. Khoản cần đối soát được hiển thị riêng và không có nút thanh toán lại.
- Hủy nhiều đơn cập nhật các đơn đã hủy ngay và giữ những đơn lỗi trong hộp thoại. Luồng VNPay mở cổng trực tiếp từ link do BE trả về.
- Bốn kịch bản trên trình duyệt với API mô phỏng đã đạt.

### Mở thanh toán từ lịch sử

- Nếu đơn được chọn nằm ngoài trang đầu, tải theo đúng ID. Nếu đơn không còn khả dụng, bỏ chọn và hiển thị lý do.
- Giao dịch cần đối soát có nhãn riêng và hiển thị số tiền dự kiến.
- `npm run build` và 34/34 test đạt. Ba kịch bản trên trình duyệt mô phỏng cũng đạt, gồm tìm đúng đơn, đơn không khả dụng và giao dịch chờ đối soát.

### Đặt khứ hồi và thời hạn giữ chỗ

- Gửi hai chiều qua một yêu cầu đặt chỗ. Khi backend trả lỗi, khách có thể sửa lựa chọn rồi thử lại.
- Trang thanh toán đếm ngược theo `hetHanGiuCho` và khóa khởi tạo giao dịch mới khi hết hạn. Trang nhập hành khách bỏ đồng hồ trước khi có đơn.
- Build và 34 test đạt. Kiểm tra trên trình duyệt với API mô phỏng đã qua luồng lỗi, thử lại, đếm ngược và hết hạn.

### Đóng ca đối soát thanh toán

- Thêm mục Đối soát để nhân viên và quản trị viên xem ca. Quản trị viên ghi nhận kết quả có mã xác nhận từ cổng. Trang kết quả thanh toán hiển thị trạng thái đã hoàn tiền.
- Kiểm tra trên trình duyệt với API mô phỏng xác nhận quản trị viên đóng được ca và nhân viên xem danh sách.

### Thử lại khứ hồi và đồng hồ thanh toán

- Lưu UUID của lượt đặt trong lịch sử điều hướng để dùng lại khi thử sau lỗi mạng hoặc khi tải lại form. Lọc chuyến về khởi hành trước khi chiều đi hạ cánh.
- Hiển thị thời gian còn lại theo mốc máy chủ và thời gian trôi qua trong trang. Kiểm tra trình duyệt với API mô phỏng đã qua luồng mất phản hồi, lọc chuyến về và lệch giờ máy khách.

### Rà soát tìm chuyến, báo cáo và chat

- Lịch giá gọi API backend và tính ngày theo giờ Việt Nam. Kết quả cũ bị bỏ qua khi đổi ngày nhanh. Form hành khách đọc ngày bay từ `dateTime` và kiểm tra cả chiều về.
- Bảng và biểu đồ đối chiếu dùng số liệu backend. Hiển thị lỗi khi kỳ trước chưa tải được, giữ tên file theo kỳ đã tạo, và xuất nhãn CSV dưới dạng văn bản.
- Chat giữ đúng trang hội thoại khi cập nhật tự động. Kết quả gửi tin gắn với phiên hoặc hội thoại đã gửi.
- Tách các trang quản trị khỏi JS tải ban đầu. Build giảm tệp JS chính từ khoảng 725,8 kB xuống 448,4 kB.

### Bộ lọc hạng vé và lịch sử giao dịch

- Chọn hạng vé từ trang chủ hoặc tìm lại ở trang kết quả. Danh sách chuyến, lịch giá và hộp chi tiết cùng dùng hạng đã chọn. Khóa xác nhận khi hạng vé vừa hết chỗ.
- Bỏ qua phản hồi lịch sử cũ có thể ghi đè bộ lọc mới và giới hạn số nút trang hiển thị.
- Build và 38/38 test đạt. Trình duyệt đã kiểm tra chọn hạng, giá đúng, hết chỗ và đổi bộ lọc khi phản hồi cũ về chậm.

### Thử lại đặt vé một chiều và tiếp tục sau đăng nhập

- Gửi lại đơn một chiều với cùng UUID. Nếu phải đăng nhập giữa luồng, khôi phục chuyến, hạng vé và UUID từ dữ liệu tạm theo tab. Hành khách nhập lại thông tin cá nhân.
- Build và 38/38 bài kiểm thử đạt. Trình duyệt xác nhận đăng nhập quay lại đúng chuyến và thử lại sau khi mất phản hồi trả về đúng đơn đã tạo.

### Lọc đơn còn hạn trên màn hình thanh toán

- Màn hình thanh toán yêu cầu API lọc các đơn còn hạn giữ chỗ. Màn hình lịch sử giữ các bộ lọc và hiển thị các đơn đã hết hạn.
- Build và 38/38 bài kiểm thử đạt. Trình duyệt kiểm tra danh sách với một đơn còn hạn và hai đơn quá hạn.

### Thử lại đăng nhập OAuth

- Hiển thị thông báo riêng khi phiên OAuth hết hạn hoặc người dùng hủy. Giữ đích đến hợp lệ khi chuyển lại trang đăng nhập để thử lại.
- Build và 38/38 bài kiểm thử đạt.

### Tự chọn hai chiều khi đặt vé khứ hồi

- Trang thanh toán chọn cả mã chiều đi và chiều về còn hạn vừa tạo. Truy vấn riêng nếu mã nằm ngoài trang danh sách. Cổng trực tuyến vẫn xử lý từng mã đặt chỗ.
- Build và 38/38 bài kiểm thử đạt. Đã kiểm tra thêm lựa chọn khứ hồi, một chiều, từ lịch sử và trường hợp một chiều hết hạn.
- Khi tích nhiều đơn, chọn mã cần thanh toán bằng nút chọn riêng trong phần thanh toán. Đã xác nhận yêu cầu tạo giao dịch chỉ dùng mã đang chọn. Build và 38/38 bài kiểm thử đạt.

### Thanh toán chung cho đơn khứ hồi mới

- Luồng đặt khứ hồi dùng API tạo một mã đặt chỗ cho cả hai chiều. Màn hình thanh toán chọn mã mới và dùng tổng tiền do backend trả.
- Khi chọn hai mã khứ hồi cũ, nút thanh toán tự gộp rồi chuẩn bị giao dịch cho mã chung. Màn hình cập nhật mã và tổng tiền do backend trả trước khi mở cổng thanh toán.

### QR mô phỏng VNPay

- Hiển thị QR mẫu, số tiền và nút xác nhận ở trang VNPay mô phỏng. Mở trang chỉ lấy trạng thái giao dịch.
- Rút gọn tiêu đề và nút xác nhận, dùng một nhãn nhỏ để báo giao dịch thử nghiệm không trừ tiền. Build và 38/38 bài kiểm thử đạt.
- Đưa ghi chú thử nghiệm xuống chân trang và làm nổi bật bước xác nhận sau khi kiểm tra mã đặt chỗ và số tiền.

### Logo hãng bay trên thẻ chuyến

- Bổ sung bốn ảnh PNG theo đường dẫn API đang trả. Thẻ trang chủ, kết quả tìm và hộp chi tiết dùng chung phần hiển thị logo có mã hãng thay thế.
- Đã kiểm tra API của chuyến DEMO261216B01 và cả bốn đường dẫn ảnh trên localhost. Build và 38/38 bài kiểm thử đạt.
- Build và 38/38 bài kiểm thử frontend đạt.

### Quyền xem báo cáo

- Chỉ hiển thị báo cáo cho nhân viên và quản trị viên. Hai đường dẫn cũ chuyển về trang có kiểm tra vai trò trước khi tải dữ liệu.
- Build và 38/38 bài kiểm thử frontend đạt. Đã kiểm tra menu và điều hướng theo vai trò.

### Danh mục điểm đến và kết quả báo cáo

- Trang Giới thiệu và Điểm đến dùng danh mục từ API. Quản trị viên có trang danh sách và biểu mẫu thêm điểm đến.
- Báo cáo dùng số liệu thật của các khoảng ngày đã chọn, mở kết quả trong hộp thoại và tải tệp Excel. Đóng hộp thoại giữ nguyên bộ lọc.
- Đạt 37 bài kiểm thử và build. Đã dùng trình duyệt kiểm tra danh mục, form admin, điều hướng khách từ hai đường dẫn báo cáo cũ, popup và bộ lọc kỳ đối chiếu.
