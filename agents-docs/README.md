# Tài liệu hướng dẫn agent – Frontend QuanLyPhongVeMayBay

Tài liệu này thuộc repository frontend. Hướng dẫn bắt buộc ở [AGENTS.md](../AGENTS.md); các chủ đề chi tiết được tách thành những file nhỏ trong `fe/`.

## Tài liệu chung

| File | Nội dung |
|---|---|
| [AGENTS.md](../AGENTS.md) | Quy tắc làm việc bắt buộc trong repository FE |
| [PROGRESS_TEMPLATE.md](PROGRESS_TEMPLATE.md) | Mẫu file tiến độ, mỗi nhánh một file `progress/<ten-nhanh>.md` để agent khác làm tiếp khi agent trước bị ngắt |

Các quyết định API được phối hợp với nhóm backend; tài liệu backend nằm trong repository backend riêng.

## Frontend

| File | Nội dung |
|---|---|
| [01-stack-va-lenh.md](fe/01-stack-va-lenh.md) | Stack React + Vite + Tailwind CSS + React Router, fetch, state React, lệnh npm |
| [02-ket-noi-backend.md](fe/02-ket-noi-backend.md) | `VITE_API_BASE_URL`, PayPal, Cloudinary signed upload, xác thực và CORS |
| [03-man-hinh-va-nghiep-vu.md](fe/03-man-hinh-va-nghiep-vu.md) | Phạm vi màn hình theo SRS, nghiệp vụ giao diện, xử lý lỗi ghế 409 |
| [04-cau-truc-code.md](fe/04-cau-truc-code.md) | Cấu trúc code theo chức năng, React Router, API client, Tailwind CSS và Cloudinary upload |
| [05-git-va-quy-trinh.md](fe/05-git-va-quy-trinh.md) | Quy tắc Git và cách làm việc theo từng chức năng nhỏ |
| [06-dung-moi-truong.md](fe/06-dung-moi-truong.md) | Dựng môi trường FE (Node, npm), lỗi thường gặp, cảnh báo không chạy lại `npm create vite` |
