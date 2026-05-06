# AI Chat Bot — Landing Page

Trang giới thiệu plugin WordPress **AI Chat Bot v1.2.0** + nút tải về `.zip`. Dùng cho header `Plugin URI` (nút "Ghé thăm trang web của plugin" trong WP Admin).

## Files

- `index.html` — single-page vanilla HTML+CSS, không framework.
- `vercel.json` — config static deploy, force download cho `/downloads/*`.
- `downloads/ai-chat-bot-v2.zip` — plugin v1.2.0 đã đóng gói chuẩn WordPress.

## Run local

Mở thẳng `index.html` bằng browser, hoặc:

```bash
python3 -m http.server 8080
# rồi vào http://localhost:8080
```

## Deploy Vercel

```bash
cd landing-page
vercel --prod --yes
```

Vercel sẽ trỏ alias chính dạng `https://<project-name>.vercel.app`.

## Cập nhật phiên bản plugin

Khi có bản mới:
1. Build zip mới → ghi đè `downloads/ai-chat-bot-v2.zip` (giữ nguyên tên).
2. Sửa version trong `index.html` (search `v1.2.0`).
3. `vercel --prod --yes` để re-deploy.
