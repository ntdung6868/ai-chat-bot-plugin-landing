# AI Chat Bot — Landing Page

Trang giới thiệu plugin WordPress **AI Chat Bot** + nút tải `.zip` từ GitHub Release latest. Dùng cho header `Plugin URI` (nút "Xem chi tiết" trong WP Admin).

Live: https://ai-chat-bot-plugin.vercel.app

## Files

- `index.html` — single-page vanilla HTML+CSS, không framework. Tự fetch GitHub API để hiển thị version mới nhất + set link download.
- `vercel.json` — config static deploy.

## Cập nhật phiên bản

Không cần đụng vào landing này. Cứ tạo Release mới ở repo plugin (`ntdung6868/plugin-chatbotAI`) — JS sẽ tự lấy `tag_name` và `browser_download_url` của asset zip mới nhất.

## Run local

```bash
python3 -m http.server 8080
# rồi vào http://localhost:8080
```

## Deploy

Auto-deploy mỗi khi push lên repo này (đã link với Vercel project `ai-chat-bot-plugin`).

Manual deploy (nếu cần):

```bash
vercel --prod --yes
```
