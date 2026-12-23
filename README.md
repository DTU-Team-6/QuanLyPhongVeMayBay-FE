# Quản lý phòng vé máy bay — Frontend

Dự án sử dụng React, Vite và JavaScript.

## Yêu cầu

Node.js 20.19+ (nhánh 20) hoặc 22.12+ và npm.

## Chạy dự án

```bash
npm install
cp .env.example .env
npm run dev
```

Mở địa chỉ do Vite hiển thị trong terminal (mặc định http://localhost:5173).
Chỉnh sửa giao diện tại `src/App.jsx`; điểm khởi động React là `src/main.jsx`.

## Kết nối backend

Backend cần chạy tại `http://localhost:8080`. Kiểm tra `.env` có cấu hình:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Sau khi thay đổi `.env`, khởi động lại Vite. Nếu chưa cấu hình biến này, các chức năng gọi API sẽ báo lỗi cấu hình thay vì tự dùng một địa chỉ backend mặc định.

Phần lớn chức năng đã gọi API qua backend. Riêng trang chủ có nút tải chuyến bay mẫu để xem giao diện; các trang hiển thị “ĐANG PHÁT TRIỂN” chưa hoàn thiện. Dữ liệu mẫu chỉ được bật thủ công, không thay thế dữ liệu API mặc định.

## Build production

```bash
npm run build
npm run preview
```

Bản build nằm trong thư mục `dist/`. Lệnh `preview` chỉ dùng kiểm tra bản build trên máy local.

## Kiểm thử

```bash
npm test
```
