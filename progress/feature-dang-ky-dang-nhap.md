# Tiến độ nhánh Đăng ký và đăng nhập

## Task hiện tại

- Chức năng: Đăng ký và đăng nhập kết nối Backend
- Nhánh: `feature/dang-ky-dang-nhap`
- Cập nhật lần cuối: 2026-11-17

## Đã xong (đã commit)

- Danh sách khách hàng dùng API BE, tìm riêng email/họ tên và phân trang; bỏ dữ liệu mẫu, hiển thị trạng thái và lỗi. Kiểm tra trình duyệt với API giả lập: danh sách, phân trang, tìm, rỗng, lỗi và đặt lại; `npm run build`, `npm test` (30/30) thành công.
- Thêm/sửa khách hàng qua API; trước khi sửa tải hồ sơ và giữ nguyên địa chỉ, quốc tịch, hạng và điểm. Kiểm tra API giả lập: thêm, sửa, lỗi email trùng, CSRF và giữ trường ẩn; build cùng 2 test payload thành công.
- Ngừng hoạt động khách hàng qua API có hộp xác nhận; giữ lịch sử, hiển thị trạng thái và vô hiệu thao tác với khách đã ngừng. Kiểm tra API giả lập: hủy, xác nhận, CSRF, trạng thái và lỗi 409; `npm run build`, `npm test` (32/32) thành công.
- Giao diện đăng ký/đăng nhập responsive, route, validation cơ bản; commit `67d0e84`.
- Điều chỉnh bố cục desktop theo thiết kế mới: form đăng ký hai cột, card đăng nhập hẹp căn giữa; Header/Footer giữ nguyên kích thước dùng chung.
- Tăng cỡ chữ desktop và chiều cao ô nhập sau khi kiểm tra trên màn hình thực tế.
- Căn card đăng nhập theo thiết kế 480px rộng, cao tự ôm nội dung (xấp xỉ 575px); không khóa chiều cao.
- Căn card đăng ký theo thiết kế 800px rộng với chiều cao tự ôm nội dung; thay icon đầu trang đăng nhập theo biểu tượng cổng và mũi tên được cung cấp.
- Đã chỉnh giao diện mobile trang thông tin cá nhân và form chỉnh sửa. Kiểm tra trình duyệt với API giả lập: không tràn ngang ở 320px và 375px, lưu/hủy và Escape hoạt động, email chỉ đọc, payload giữ địa chỉ/quốc tịch/giấy tờ; dialog desktop căn giữa ở 1440px. `npm run build` và `git diff --check` thành công.
- Đã chỉnh giao diện mobile trang đổi mật khẩu. Kiểm tra trình duyệt với API giả lập: không tràn ngang ở 320px và 375px; quên mật khẩu, hiện mật khẩu, kiểm tra xác nhận, hủy và gửi thành công hoạt động; request có CSRF và cookie. Ô nhập và nút desktop giữ kích thước/bố cục cũ ở 1440px. `npm run build` và `git diff --check` thành công.

## Đã xong

- Giữ giao diện đăng nhập/đăng ký và kiểm tra biểu mẫu trên trình duyệt.
- Form đăng ký gọi `POST /api/v1/auth/register`, gửi đầy đủ thông tin được BE lưu, hiển thị lỗi trường và chuyển sang đăng nhập khi thành công.
- Form đăng nhập gọi `POST /api/v1/auth/login`, cập nhật `AuthContext` và không lưu token phía FE.
- Màn hình thông tin cá nhân tải và lưu hồ sơ qua `GET/PUT /api/v1/auth/me`; email chỉ đọc, khách hàng có thể sửa quốc tịch và giấy tờ. FE khởi tạo CSRF khi cần và cập nhật context sau khi lưu.
- Kiểm tra giả lập trên trình duyệt: lưu thành công, gửi CSRF và giữ địa chỉ; lỗi tải vô hiệu hóa chỉnh sửa, lỗi lưu giữ form và hiện thông báo; nút hủy đóng form. `npm run build` thành công.
- `authService` khởi tạo cookie CSRF nếu chưa có trước POST đăng ký/đăng nhập.
- Đăng xuất chuyển về trang đăng nhập sau khi BE xác nhận; hiển thị thông báo đăng ký, đăng xuất thành công hoặc lỗi đăng xuất.
- Kiểm tra giao diện đăng ký và đăng xuất với API giả lập; kiểm tra đăng xuất trên desktop và mobile.
- Nhập `develop`, giữ giao diện xác thực của nhánh và chuyển hướng đăng nhập theo `next` hoặc vai trò của `develop`.
- Kiểm tra chuyển hướng đăng nhập với API giả lập; chưa kiểm tra lại với BE thật.

## Đang dở

- BE đã thêm giới hạn gửi email quên mật khẩu qua MySQL: một yêu cầu/email/60 giây và 10 yêu cầu/IP trong cửa sổ cố định 15 phút; migration đã được người dùng đồng ý áp dụng vào `ve_may_bay_fe_test_moi`. 34 test chọn lọc BE, gồm test MySQL và controller/xác thực, cùng build BE thành công; chưa kiểm thử HTTP thật sau thay đổi. FE hiển thị thông báo lỗi từ BE.
- Đã sửa trang tìm chuyến giữ lựa chọn hạng vé trong URL khi tải lại hoặc quay về; dữ liệu giá và ghế được lấy lại từ kết quả tìm kiếm BE, vé không còn phù hợp có thông báo chọn lại. Trên trang hồ sơ, thông báo thành công cũ được xóa khi bắt đầu chỉnh sửa thông tin hoặc thay ảnh. Kiểm tra trình duyệt với API giả lập cho vé một chiều, khứ hồi, bỏ chọn, đổi ngày, vé không còn phù hợp và hai thao tác hồ sơ; `npm run build`, `npm test` (29/29) và `git diff --check` thành công.
- Ngày 2026-11-19, bổ sung 540 chuyến bay giả mã `DEMO26A` và 1.080 hạng vé vào `ve_may_bay_fe_test_moi`, từ 20/11 đến 19/12/2026, gồm 18 tuyến hai chiều giữa SGN và 9 sân bay. Tổng cộng có 568 chuyến. Đã kiểm tra API top 10, tìm kiếm và chi tiết trên ba tuyến/ngày mẫu với BE tạm; không sửa dữ liệu cũ.
- Ngày 2026-11-19, với xác nhận của người dùng, đã dựng database riêng `ve_may_bay_fe_test_moi` theo schema BE và các migration cần thiết; giữ nguyên database cũ. Dữ liệu giả gồm 10 sân bay, 2 hãng, 28 chuyến bay từ ngày 20 đến 26/11/2026, 56 hạng vé, tài khoản thử và hai đơn/giao dịch mô phỏng. Không thanh toán thật. Thông tin đăng nhập được lưu riêng ngoài repo.
- Kiểm tra API top 10, tìm kiếm, chi tiết chuyến, đăng ký, đăng nhập, đổi mật khẩu, đọc/sửa hồ sơ, thêm/sửa/ngừng nhân viên, tạo đặt chỗ và xem hai giao dịch mẫu thành công. Giao diện trang chủ, tìm chuyến khứ hồi, chi tiết và trang nhập hành khách hiển thị dữ liệu thật từ BE. Danh sách nhân viên GET trả HTTP 500 vì nhánh BE chưa có endpoint tương ứng; API giá theo ngày trả 404.
- Lỗi cần xử lý trước khi dùng dữ liệu thật: tài khoản khách thử khác xem được lịch sử giao dịch của khách thử ban đầu; đơn mới tạo qua API chưa gắn `khach_hang_id`. Chưa thử thanh toán qua cổng sandbox. Schema hiện tại quản lý số chỗ theo hạng vé, không có bảng máy bay/ghế riêng.
- Đã nối đổi ảnh đại diện với BE/Cloudinary: kiểm tra loại và kích thước, preview, tải trực tiếp lên Cloudinary bằng chữ ký BE, xác minh/lưu ảnh ở BE và đồng bộ AuthContext; hiển thị avatar trong hồ sơ, Header và sidebar; nút “Thay ảnh” đặt bên phải ảnh. `npm run build` thành công.
- Đã kết nối ghi nhớ đăng nhập và refresh token; người dùng đã áp dụng migration BE vào database kiểm thử.
- Đã thêm trang quên và đặt lại mật khẩu, nối API BE và nút liên quan. `npm run build`, `node --test src/features/auth/authValidation.test.js` và `git diff --check` thành công. Gửi yêu cầu từ FE tới BE thử nghiệm trả thông báo chung sau khi đặt `MAIL_FROM` tạm thời; người dùng xác nhận nhận email Mailtrap, đặt lại mật khẩu, đăng nhập thành công và không dùng lại được liên kết. Kiểm tra liên kết giả cho thấy fragment được xóa và BE trả lỗi token không hợp lệ. Ngày 2026-11-19, người dùng xác nhận liên kết mới bị từ chối sau khi chờ quá 15 phút; truy vấn database xác nhận liên kết mới nhất đã hết hạn và chưa được đánh dấu sử dụng.
- Đã nối nút đăng nhập Google/Facebook và callback FE; bảng OAuth trên database kiểm thử đã được người dùng xác nhận khớp migration. Người dùng xác nhận đăng nhập Google và Facebook thật thành công.
- Kiểm tra giả lập callback OAuth thành công, email trùng và phiên không hợp lệ; các nút chuyển tới đúng đường dẫn BE. OAuth dùng cookie phiên, không áp dụng lựa chọn ghi nhớ.
- Kiểm tra giả lập: checkbox gửi đúng cả hai giá trị; hai request 401 đồng thời dùng một refresh trong cùng tab; refresh thất bại hoặc request thử lại vẫn 401 chuyển phiên đã đăng nhập về trang đăng nhập.
- Kiểm tra API BE với database thật: cookie phiên/có thời hạn, rotation, đăng xuất, dùng lại token và hai refresh đồng thời đều đạt. Đã tạo tài khoản giả trong database kiểm thử; không xoá dữ liệu.
- Người dùng báo đăng nhập không chọn ghi nhớ, sau 15 phút tải lại vẫn đăng nhập.
- Đã sửa đồng bộ trạng thái đăng nhập/đăng xuất giữa các tab; kiểm tra giả lập hai tab, kể cả khi BroadcastChannel không có và quay lại tab.
- Đã chỉnh biểu tượng tài khoản, trạng thái chờ xác thực và menu tài khoản chỉ gồm thông tin cá nhân, đăng xuất; kiểm tra menu desktop/mobile với API giả lập.
- Dropdown tài khoản và menu mobile tự đóng khi nhấn bên ngoài hoặc nhấn Escape; đã kiểm tra bằng API giả lập.
- Đã kết nối trang đổi mật khẩu với `POST /api/v1/auth/change-password` qua `authService`, gồm CSRF, kiểm tra mật khẩu/xác nhận, trạng thái gửi và xử lý lỗi từ BE. Thêm nút “Quên mật khẩu?” dạng UI-only, không gọi API; thanh độ mạnh đổi đỏ/cam/vàng/xanh theo số điều kiện đạt. `npm run build` và `git diff --check` đạt.
- Ngày 2026-11-18 kiểm thử FE với BE và Cloudinary thật trên database kiểm thử được người dùng xác nhận: đăng ký 201, đăng nhập 200, sửa hồ sơ 200 và dữ liệu còn sau tải lại; xin chữ ký, upload và lưu avatar đều 200, ảnh tải được sau tải lại; đổi mật khẩu 200, mật khẩu cũ đăng nhập trả 401, mật khẩu mới đăng nhập 200; đăng xuất 204. Tài khoản và ảnh kiểm thử vẫn tồn tại. Kiểm thử này chưa bao phủ mọi trường hợp lỗi hoặc các luồng phiên dài hạn.
- Đã bổ sung hướng dẫn cho agent FE thiết lập và kiểm thử đăng ký, đăng nhập, hồ sơ và đổi mật khẩu; hướng dẫn BE nằm trong repo BE.
- Chưa xác nhận đầy đủ luồng FE/BE thật trên giao diện với lựa chọn ghi nhớ, đóng/mở trình duyệt, đồng bộ nhiều tab hoặc chờ hết hạn thực tế 7 ngày.

## Việc tiếp theo (theo thứ tự)

0. Kiểm thử quản lý khách hàng với BE và dữ liệu thử phù hợp khi được phép; chưa ghi dữ liệu kiểm thử lên TiDB.
1. Kiểm tra luồng FE/BE thật trên giao diện và kiểm tra đồng bộ nhiều tab.
2. Kiểm tra thêm trường hợp upload avatar thất bại và thay ảnh cũ trên môi trường kiểm thử khi cần.
3. Kiểm tra thêm các trường hợp OAuth bị từ chối, email trùng và phiên hết hạn với provider thật khi cần.
4. Hoàn thiện các biện pháp bảo vệ khôi phục mật khẩu trước production.

## Quyết định đã chốt và lưu ý

- Bám theo thiết kế mobile ban đầu và thiết kế desktop cập nhật sau đó; card đăng nhập rộng tối đa 480px và card đăng ký tối đa 800px, chiều cao tự nhiên theo nội dung; Header/Footer dùng chung, không thu nhỏ riêng trên trang xác thực.
- Không lưu mật khẩu hoặc token vào `localStorage`/`sessionStorage`.
- Thêm kiểm tra tuổi từ 18 trở lên, điều kiện mật khẩu và xác nhận mật khẩu phía FE.
- `GET /api/v1/auth/me` kiểm tra phiên chung khi ứng dụng khởi động; BE đã bổ sung endpoint refresh trên nhánh `feature/auth-fe-integration`.
- Database `ve_may_bay` trên máy kiểm thử thiếu các cột BE yêu cầu; người dùng đã chọn `ve_may_bay_dong_bo_test` để thử.

## Lỗi đang gặp (nếu có)

- `npm test`: đạt 20/20 test.
- `npm run build`: thành công; Vite cảnh báo chunk JavaScript 668.22 kB lớn hơn 500 kB.
- BE: `./gradlew test --tests 'com.team6.quanlyvemaybay.service.AuthServiceTest' --tests 'com.team6.quanlyvemaybay.controller.AuthControllerTest'` thành công.
