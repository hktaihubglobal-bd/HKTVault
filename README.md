# HKTVault — HKT DIRECTOR AI Studio

**Tiếng Việt** · [English](README.en.md)

**Zero-bloat, cross-platform Local Web Studio & CLI media downloader by [HKT AI HUB](https://www.facebook.com/hktaihib).**  
*DISCOVER. LEARN. CREATE.*  
Tải video 4K, nhạc **Suno AI**, tách MP3, cắt video, xuất GIF — miễn phí, chạy cục bộ, không nhồi file `.exe` vào bộ cài.

---

## Điểm nổi bật

- **Zero-Bundled & Zero-Dependency:** Không phụ thuộc `node_modules` (`dependencies: {}`), không đóng gói sẵn `.exe`/`.dmg` nên **không bị phần mềm diệt virus / Windows SmartScreen báo nhầm**.
- **Hỗ trợ 1.000+ trang web + Suno AI:**
  - **Video & Mạng xã hội:** YouTube (Video, Shorts, Playlist, Kênh), TikTok, Facebook, Instagram, Douyin, Bilibili, X (Twitter), Threads, Reddit, Pinterest, Vimeo, Twitch...
  - **Âm nhạc & AI:** **Suno AI** (`https://suno.com/song/...` — tải trực tiếp MP4/MP3), SoundCloud, Bandcamp, YouTube Music.
- **Giao diện HKT DIRECTOR AI:** Studio hiện đại, hỗ trợ song ngữ **Tiếng Việt / English**, Dark / Light mode, theo dõi tiến độ hàng đợi thời gian thực (SSE).
- **Bảo mật & An toàn tài khoản:**
  - **Cookie Vault (AES-256-GCM + scrypt):** Dán `cookies.txt` để mã hóa cục bộ, không cần Playwright hay Chrome.
  - **Domain-aware Rate-Limit Guard:** Tự giãn cách request theo từng domain để tránh bị giới hạn IP hoặc khóa tài khoản.
  - **Tự kiểm tra SHA-256:** Lần đầu chạy tự tải `yt-dlp` chính thức từ GitHub Releases và đối chiếu `SHA2-256SUMS`.

---

## Yêu cầu & Cài đặt nhanh

Yêu cầu: **Node.js >= 18.18.0** (khuyến nghị Node 20/22+ từ [nodejs.org](https://nodejs.org)).

### Cách 1: Bấm đúp để chạy ngay (Khuyên dùng)
1. Tải mã nguồn về máy (**Code → Download ZIP** rồi giải nén, hoặc `git clone`).
2. **Windows:** Bấm đúp vào file **`HKTVault.bat`**.  
   **macOS:** Bấm đúp vào file **`HKTVault.command`** *(lần đầu có thể cần chuột phải → Open hoặc chạy `chmod +x HKTVault.command`)*.
3. Công cụ sẽ **tự động tải `yt-dlp` (kiểm tra SHA-256)** ở lần đầu và tự mở Web Studio tại `http://127.0.0.1:4782`.

### Cách 2: Chạy bằng dòng lệnh (CLI)
```bash
git clone https://github.com/<your-username>/HKTVault.git
cd HKTVault
node bin/hktvault.mjs
```

### Cài thêm FFmpeg (khuyến nghị để tải 4K, ghép hình+tiếng, xuất MP3 & GIF)
- **Windows:** `winget install Gyan.FFmpeg`
- **macOS:** `brew install ffmpeg`
- **Linux (Ubuntu/Debian):** `sudo apt install ffmpeg`

*(Nếu máy chưa cài FFmpeg, HKTVault vẫn tự động chọn định dạng `.mp4` gộp sẵn để phát được ngay).*

---

## Hướng dẫn sử dụng nhanh

1. **Tải video / Suno AI / Playlist:** Dán link vào tab **Tải xuống** → bấm **Tải ngay** (hoặc **Phân tích** nếu là playlist/kênh).
2. **Tải trang cần đăng nhập (Douyin, nhóm kín...):** Chọn trình duyệt ở mục *Xác thực (Cookie)* hoặc dán `cookies.txt` vào **Cookie Vault** trong tab **Công cụ & Vault**.
3. **Xem tiến độ & Lịch sử:** Theo dõi ở tab **Hàng đợi** và tìm lại file đã tải ở tab **Lịch sử** (lưu mặc định tại `Downloads/HKTVault`).

---

## Kiểm thử (Testing)

```bash
node --test test/*.test.mjs
```

---

## Xác thực bản gốc (SHA-256) & Kênh chính thức

- **Kênh chính thức:** [HKT AI HUB — DISCOVER. LEARN. CREATE.](https://www.facebook.com/hktaihib)
- Kiểm tra toàn vẹn mã nguồn bằng file [`SHA256SUMS.txt`](SHA256SUMS.txt) (tạo lại bằng `node scripts/generate-checksums.mjs`).

## Giấy phép

Phát hành theo giấy phép [MIT](LICENSE) — **HKT AI HUB**. Chỉ sử dụng để tải nội dung bạn có quyền sở hữu hoặc được phép tải.
