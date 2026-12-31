# HKTVault — HKT DIRECTOR AI Studio

[Tiếng Việt](README.md) · **English**

**Zero-bloat, cross-platform Local Web Studio & CLI media downloader by [HKT AI HUB](https://www.facebook.com/hktaihib).**  
*DISCOVER. LEARN. CREATE.*  
Download 4K videos, **Suno AI** tracks, extract MP3, trim/split clips, and export GIFs — free, local-first, and with **no bundled `.exe` binaries**.

---

## Highlights

- **Zero-Bundled & Zero-Dependency:** No `node_modules` (`dependencies: {}`) and no bundled `.exe`/`.dmg` installers, preventing antivirus and Windows SmartScreen false positives.
- **1,000+ Supported Sites + Suno AI:**
  - **Video & Social:** YouTube (Videos, Shorts, Playlists, Channels), TikTok, Facebook, Instagram, Douyin, Bilibili, X (Twitter), Threads, Reddit, Pinterest, Vimeo, Twitch, and more.
  - **Music & AI:** **Suno AI** (`https://suno.com/song/...` — direct MP4/MP3 download), SoundCloud, Bandcamp, YouTube Music.
- **HKT DIRECTOR AI Studio UI:** Modern dark/light Web Studio, bilingual (**English / Tiếng Việt**), real-time queue progress via SSE.
- **Security & Account Protection:**
  - **Cookie Vault (AES-256-GCM + scrypt):** Paste `cookies.txt` to encrypt locally without Playwright or Chrome dependencies.
  - **Domain-aware Rate-Limit Guard:** Automatically spaces requests per domain to help prevent IP throttling or account restrictions.
  - **SHA-256 Verified Bootstrap:** On first run, downloads official `yt-dlp` from GitHub Releases and verifies it against `SHA2-256SUMS`.

---

## Quick Start

Requirement: **Node.js >= 18.18.0** (Node 20/22+ recommended from [nodejs.org](https://nodejs.org)).

### Option 1: Double-Click Launch (Recommended)
1. Download this repository (**Code → Download ZIP** and extract, or `git clone`).
2. **Windows:** Double-click **`HKTVault.bat`**.  
   **macOS:** Double-click **`HKTVault.command`** *(on first run you may need Right-click → Open or `chmod +x HKTVault.command`)*.
3. On first launch, `yt-dlp` is **automatically downloaded and SHA-256 verified**, then the Web Studio opens at `http://127.0.0.1:4782`.

### Option 2: CLI
```bash
git clone https://github.com/<your-username>/HKTVault.git
cd HKTVault
node bin/hktvault.mjs
```

### Optional: Install FFmpeg (for 4K/1080p merging, MP3, Trim & GIF export)
- **Windows:** `winget install Gyan.FFmpeg`
- **macOS:** `brew install ffmpeg`
- **Linux (Ubuntu/Debian):** `sudo apt install ffmpeg`

*(Without FFmpeg, HKTVault automatically falls back to pre-muxed `.mp4` streams so downloads still play out of the box.)*

---

## Usage

1. **Download Video / Suno AI / Playlist:** Paste a URL in the **Download** tab → click **Download Now** (or **Analyze** for playlists/channels).
2. **Authenticated Sites (Douyin, private groups...):** Select your browser under *Authentication (Cookies)* or paste `cookies.txt` into the **Cookie Vault** under **Tools & Vault**.
3. **Track Progress & History:** Monitor live progress in **Queue** and find completed files in **History** (saved to `Downloads/HKTVault` by default).

---

## Integrity Verification (SHA-256) & Official Channel

- **Official Channel:** [HKT AI HUB — DISCOVER. LEARN. CREATE.](https://www.facebook.com/hktaihib)
- Verify source integrity using [`SHA256SUMS.txt`](SHA256SUMS.txt) (regenerate with `node scripts/generate-checksums.mjs`).

## Testing

```bash
node --test test/*.test.mjs
```

## License

Released under the [MIT](LICENSE) License — **HKT AI HUB**. Only download content you own or have permission to download.
