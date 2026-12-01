# Tiến độ nhánh feature/hoan-thien-dat-ve-thanh-toan-tin-tuc (FE)

## Task hiện tại

- Sửa 4 lỗi đã thống nhất; FE phụ trách phần giao diện. Mục đang làm:
  2. Hủy vé không có bước xác nhận.
- Nhánh: `feature/hoan-thien-dat-ve-thanh-toan-tin-tuc`
- Cập nhật lần cuối: 2026-12-01, agent Codex

## Đã xong (chưa commit)

- Mục 2 – thêm bước xác nhận khi hủy đơn đặt chỗ ở màn hình thanh toán:
  - Thêm `src/features/payment/components/CancelBookingDialog.jsx`: hộp thoại
    `alertdialog` xác nhận trước khi hủy, liệt kê các mã đặt chỗ sẽ hủy, nút
    "Giữ lại đơn" / "Xác nhận hủy", hỗ trợ Escape, hiển thị lỗi để thử lại.
  - `PaymentPage.jsx`: nút "Hủy vé" không còn gọi hủy ngay. Giờ mở hộp thoại
    (`cancelCandidates`), chỉ khi người dùng xác nhận mới gọi
    `paymentService.cancelBooking` cho từng đơn. Giữ nguyên xử lý 404/405 (BE
    chưa hỗ trợ) và thông báo thành công theo số lượng đơn.

## Đang dở

- Chưa commit mục 2.
- Mục 3 (ảnh tin tức > 1 MB) và mục 4 (giới hạn số khách) chưa làm.

## Việc tiếp theo (theo thứ tự)

1. Người dùng review mục 2, rồi commit.
2. Mục 3 – ảnh tin tức > 1 MB.
3. Mục 4 – thống nhất giới hạn số khách.

## Quyết định đã chốt và lưu ý

- Hộp thoại xác nhận theo mẫu `alertdialog` dùng chung (giống
  `EmployeeDeleteDialog`, `NewsDeleteDialog`).
- Xác nhận thanh toán vẫn do BE làm; FE chỉ thêm bước xác nhận cho thao tác hủy.

## Kết quả chạy thật

- `vite build`: thành công, 141 modules, chỉ còn cảnh báo kích thước chunk có sẵn.
- `node --test "src/**/*.test.js"`: 29/29 pass.
