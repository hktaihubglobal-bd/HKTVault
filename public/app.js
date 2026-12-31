const I18N = {
  vi: {
    navStudio: "Tải xuống",
    navQueue: "Hàng đợi",
    navHistory: "Lịch sử",
    navTools: "Công cụ & Vault",
    navGuide: "Hướng dẫn",
    pageTitle: "Studio Tải Xuống & Phân Tích",
    subtitle: "Tải video 4K, nhạc Suno AI, tách MP3, tạo GIF & bảo vệ tài khoản với Rate-Limit Guard",
    localSecure: "127.0.0.1 · Bảo mật cục bộ",
    supportedLabel: "Nền tảng gợi ý (bấm để chèn mẫu link):",
    urlLabel: "Link video, nhạc Suno AI, playlist hoặc kênh",
    analyze: "Phân tích",
    quickDownload: "Tải ngay",
    quality: "Chất lượng",
    qBest: "Tốt nhất (4K / Best)",
    authSource: "Xác thực (Cookie)",
    authNone: "Không dùng (Công khai)",
    authVault: "Cookie Vault (Đã mã hóa)",
    authChrome: "Trình duyệt Chrome",
    authEdge: "Trình duyệt Edge",
    authFirefox: "Trình duyệt Firefox",
    authBrave: "Trình duyệt Brave",
    analyzeTitle: "Kết quả phân tích",
    urlPlaceholder: "https://www.youtube.com/watch?v=... hoặc https://suno.com/song/...",
    historyPlaceholder: "Tìm theo tiêu đề hoặc URL...",
    noJobs: "Chưa có tác vụ nào.",
    noHistory: "Lịch sử trống.",
    btnCancel: "Hủy",
    btnRetry: "Thử lại",
    btnDelete: "Xóa",
    btnAdd: "Thêm",
    vaultSaved: "Trạng thái: Đã lưu Cookie Vault (mã hóa AES-256-GCM).",
    vaultEmpty: "Trạng thái: Chưa có cookie nào được lưu.",
    notInstalled: "Chưa cài",
    installHint: "Chưa cài — Cài nhanh:",
    trimStart: "Cắt từ (giây)",
    trimEnd: "Đến (giây, 0 = hết)",
    splitSec: "Chia đoạn (giây, 0 = tắt)",
    subLangs: "Ngôn ngữ phụ đề",
    audioOnly: "Chỉ lấy âm thanh (MP3)",
    downloadSubs: "Tải phụ đề",
    embedSubs: "Nhúng phụ đề",
    toGif: "Xuất thành GIF",
    queueAll: "Thêm tất cả vào hàng đợi",
    clearHistory: "Xóa lịch sử",
    toolsTitle: "Công cụ lõi (Zero-Bundled)",
    toolsDesc: "Không nhồi file .exe vào bộ cài để tránh báo nhầm virus. Tải yt-dlp trực tiếp từ GitHub kèm kiểm tra SHA-256.",
    installYtdlp: "Cài đặt / Cập nhật yt-dlp (SHA-256)",
    vaultTitle: "Cookie Vault (AES-256-GCM)",
    vaultDesc: "Dán nội dung file cookies.txt (Netscape) để mã hóa cục bộ bằng AES-256-GCM + scrypt. Không cần Playwright/Chrome.",
    saveVault: "Mã hóa & Lưu",
    clearVault: "Xóa Vault",
    settingsTitle: "Cài đặt hệ thống & Rate-Limit Guard",
    outputDir: "Thư mục lưu",
    concurrency: "Số luồng tải song song (1-8)",
    domainDelay: "Giãn cách mỗi domain (ms)",
    saveSettings: "Lưu cài đặt",
    g1Title: "1. Tải Video, Nhạc Suno AI & Playlist",
    g1Desc: "Dán link vào ô tìm kiếm ở tab Tải xuống: bấm Tải ngay để tải nhanh 1 link, hoặc bấm Phân tích để xem danh sách Playlist/Kênh. Với Suno AI (suno.com/song/...), chọn Chỉ lấy âm thanh (MP3) nếu muốn tải nhạc MP3.",
    g2Title: "2. Cài FFmpeg để tải 4K, MP3 & GIF",
    g2Desc: "Nếu máy chưa cài FFmpeg, HKTVault vẫn tự chọn MP4 gộp sẵn. Để mở khóa 4K/1080p, tách MP3, cắt video, chia đoạn và xuất GIF, hãy cài FFmpeg 1 lần:",
    g3Title: "3. Tải trang yêu cầu đăng nhập (Douyin, nhóm kín...)",
    g3Desc: "Chọn trình duyệt bạn đã đăng nhập ở mục Xác thực (Cookie), hoặc xuất file cookies.txt (Netscape) rồi dán vào Cookie Vault ở tab Công cụ & Vault để mã hóa AES-256-GCM cục bộ.",
    g4Title: "4. Bảo vệ tài khoản (Rate-Limit Guard)",
    g4Desc: "Khi tải hàng loạt từ cùng 1 nền tảng (Douyin/TikTok/Facebook), hãy giữ Giãn cách mỗi domain từ 2500ms trở lên trong tab Công cụ & Vault để tránh bị giới hạn IP hoặc khóa tài khoản.",
  },
  en: {
    navStudio: "Download",
    navQueue: "Queue",
    navHistory: "History",
    navTools: "Tools & Vault",
    navGuide: "User Guide",
    pageTitle: "Director Media Studio",
    subtitle: "4K video, Suno AI music, MP3 audio, GIF converter & account-safe Rate-Limit Guard",
    localSecure: "127.0.0.1 · Local Vault",
    supportedLabel: "Suggested platforms (click to insert sample URL):",
    urlLabel: "Video, Suno AI track, playlist or channel URL",
    analyze: "Analyze",
    quickDownload: "Download Now",
    quality: "Quality",
    qBest: "Best (4K / Best)",
    authSource: "Authentication (Cookies)",
    authNone: "None (Public)",
    authVault: "Cookie Vault (Encrypted)",
    authChrome: "Chrome Browser",
    authEdge: "Edge Browser",
    authFirefox: "Firefox Browser",
    authBrave: "Brave Browser",
    analyzeTitle: "Analysis Results",
    urlPlaceholder: "https://www.youtube.com/watch?v=... or https://suno.com/song/...",
    historyPlaceholder: "Search by title or URL...",
    noJobs: "No jobs yet.",
    noHistory: "History is empty.",
    btnCancel: "Cancel",
    btnRetry: "Retry",
    btnDelete: "Delete",
    btnAdd: "Add",
    vaultSaved: "Status: Cookie Vault saved (AES-256-GCM encrypted).",
    vaultEmpty: "Status: No cookies saved yet.",
    notInstalled: "Not installed",
    installHint: "Not installed — Quick install:",
    trimStart: "Trim start (sec)",
    trimEnd: "Trim end (sec, 0 = full)",
    splitSec: "Split every (sec, 0 = off)",
    subLangs: "Subtitle languages",
    audioOnly: "Audio only (MP3)",
    downloadSubs: "Download subtitles",
    embedSubs: "Embed subtitles",
    toGif: "Convert to GIF",
    queueAll: "Queue all items",
    clearHistory: "Clear history",
    toolsTitle: "Core Tools (Zero-Bundled)",
    toolsDesc: "No bundled .exe binaries to avoid antivirus false positives. Downloads yt-dlp directly from GitHub with SHA-256 verification.",
    installYtdlp: "Install / Update yt-dlp (SHA-256)",
    vaultTitle: "Cookie Vault (AES-256-GCM)",
    vaultDesc: "Paste Netscape cookies.txt content to encrypt locally with AES-256-GCM + scrypt. No Playwright/Chrome needed.",
    saveVault: "Encrypt & Save",
    clearVault: "Clear Vault",
    settingsTitle: "System Settings & Rate-Limit Guard",
    outputDir: "Output folder",
    concurrency: "Concurrent downloads (1-8)",
    domainDelay: "Per-domain delay (ms)",
    saveSettings: "Save settings",
    g1Title: "1. Download Video, Suno AI Music & Playlists",
    g1Desc: "Paste a URL in the Download tab: click Download Now for a single link, or Analyze to browse Playlist/Channel items. For Suno AI (suno.com/song/...), check Audio only (MP3) to download MP3 audio.",
    g2Title: "2. Install FFmpeg for 4K, MP3 & GIF",
    g2Desc: "Without FFmpeg, HKTVault automatically picks pre-muxed MP4 streams. To unlock 4K/1080p merging, MP3 extraction, trim, split, and GIF export, install FFmpeg once:",
    g3Title: "3. Authenticated Sites (Douyin, private groups...)",
    g3Desc: "Choose your logged-in browser under Authentication (Cookies), or export a Netscape cookies.txt file and paste it into the AES-256-GCM Cookie Vault under Tools & Vault.",
    g4Title: "4. Account Protection (Rate-Limit Guard)",
    g4Desc: "When batch-downloading from the same platform (Douyin/TikTok/Facebook), keep Per-domain delay at 2500ms or higher under Tools & Vault to help avoid IP throttling or account bans.",
  },
};

let lang = "vi";
let analyzedItems = [];
let jobs = [];

const $ = (sel) => document.querySelector(sel);

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => (el.hidden = true), 3500);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function applyI18n() {
  const dict = I18N[lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
  $("#url-input").placeholder = dict.urlPlaceholder;
  $("#history-search").placeholder = dict.historyPlaceholder;
  $("#lang-toggle").textContent = lang === "vi" ? "EN" : "VI";
}

function gatherOptions(url, title) {
  const authVal = $("#opt-auth").value;
  return {
    url,
    title: title || url,
    quality: $("#opt-quality").value,
    audioOnly: $("#opt-audio").checked,
    downloadSubtitles: $("#opt-subs").checked,
    embedSubtitles: $("#opt-embed-subs").checked,
    subtitleLangs: $("#opt-sub-langs").value,
    trimStart: Number($("#opt-trim-start").value) || 0,
    trimEnd: Number($("#opt-trim-end").value) || 0,
    toGif: $("#opt-gif").checked,
    splitSeconds: Number($("#opt-split").value) || 0,
    useVaultCookies: authVal === "vault",
    browser: authVal.startsWith("browser:") ? authVal.split(":")[1] : null,
  };
}

function renderQueue() {
  const list = $("#queue-list");
  const activeCount = jobs.filter((j) => ["queued", "downloading", "postprocessing"].includes(j.status)).length;
  const badge = $("#queue-badge");
  badge.hidden = activeCount === 0;
  badge.textContent = String(activeCount);

  if (!jobs.length) {
    list.innerHTML = `<p class="muted">${I18N[lang].noJobs}</p>`;
    return;
  }

  list.innerHTML = "";
  for (const job of jobs) {
    const row = document.createElement("div");
    row.className = "item-row";

    const info = document.createElement("div");
    info.className = "item-info";
    const title = document.createElement("strong");
    title.textContent = job.title;
    const meta = document.createElement("small");
    const parts = [job.status.toUpperCase(), `${Math.round(job.progress || 0)}%`];
    if (job.speed) parts.push(job.speed);
    if (job.eta) parts.push(`ETA ${job.eta}`);
    if (job.error) parts.push(`— ${job.error}`);
    meta.textContent = parts.join(" · ");

    const bar = document.createElement("div");
    bar.className = "progress-bar";
    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = `${Math.min(100, Math.max(0, job.progress || 0))}%`;
    bar.appendChild(fill);

    info.append(title, meta, bar);

    const actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.gap = "6px";

    if (["queued", "downloading", "postprocessing"].includes(job.status)) {
      const cancelBtn = document.createElement("button");
      cancelBtn.className = "danger-btn";
      cancelBtn.textContent = I18N[lang].btnCancel;
      cancelBtn.onclick = () => api(`/api/jobs/${job.id}/cancel`, { method: "POST" }).then(loadJobs);
      actions.appendChild(cancelBtn);
    } else {
      const retryBtn = document.createElement("button");
      retryBtn.className = "secondary-btn";
      retryBtn.textContent = I18N[lang].btnRetry;
      retryBtn.onclick = () => api(`/api/jobs/${job.id}/retry`, { method: "POST" }).then(loadJobs);
      const delBtn = document.createElement("button");
      delBtn.className = "ghost-btn";
      delBtn.textContent = I18N[lang].btnDelete;
      delBtn.onclick = () => api(`/api/jobs/${job.id}`, { method: "DELETE" }).then(loadJobs);
      actions.append(retryBtn, delBtn);
    }

    row.append(info, actions);
    list.appendChild(row);
  }
}

async function loadJobs() {
  jobs = await api("/api/jobs");
  renderQueue();
}

async function loadHistory() {
  const q = encodeURIComponent($("#history-search").value || "");
  const items = await api(`/api/history?q=${q}`);
  const list = $("#history-list");
  if (!items.length) {
    list.innerHTML = `<p class="muted">${I18N[lang].noHistory}</p>`;
    return;
  }
  list.innerHTML = "";
  for (const item of items) {
    const row = document.createElement("div");
    row.className = "item-row";
    const info = document.createElement("div");
    info.className = "item-info";
    const t = document.createElement("strong");
    t.textContent = item.title;
    const m = document.createElement("small");
    m.textContent = `${item.outputPath || item.url} · ${new Date(item.completedAt).toLocaleString()}`;
    info.append(t, m);
    row.appendChild(info);
    list.appendChild(row);
  }
}

async function loadToolsAndVault() {
  const [tools, vault, settings] = await Promise.all([
    api("/api/tools"),
    api("/api/vault/status"),
    api("/api/settings"),
  ]);

  $("#tool-pills").innerHTML = `
    <span class="pill ${tools.ytdlp.available ? "ok" : "warn"}">yt-dlp: ${tools.ytdlp.available ? "OK" : "Missing"}</span>
    <span class="pill ${tools.ffmpeg.available ? "ok" : "warn"}">ffmpeg: ${tools.ffmpeg.available ? "OK" : "Missing"}</span>
  `;

  $("#tools-status-box").innerHTML = `
    <div><strong>yt-dlp:</strong> ${tools.ytdlp.available ? `${tools.ytdlp.version} (${tools.ytdlp.source})` : I18N[lang].notInstalled}</div>
    <div><strong>FFmpeg:</strong> ${tools.ffmpeg.available ? `${tools.ffmpeg.version} (${tools.ffmpeg.source})` : `${I18N[lang].installHint} <code>${tools.ffmpegInstallHint}</code>`}</div>
  `;

  $("#vault-status").textContent = vault.hasCookies
    ? I18N[lang].vaultSaved
    : I18N[lang].vaultEmpty;

  $("#set-output-dir").value = settings.outputDir || "";
  $("#set-concurrency").value = settings.concurrency || 3;
  $("#set-delay").value = settings.minDomainDelayMs ?? 2500;
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $(`#tab-${btn.dataset.tab}`).classList.add("active");
    if (btn.dataset.tab === "history") loadHistory();
  });
});

document.querySelectorAll("#platform-chips .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const input = $("#url-input");
    input.value = chip.dataset.sample || "";
    input.focus();
    toast(`Đã chèn mẫu link ${chip.textContent} — hãy dán đầy đủ URL!`);
  });
});

$("#lang-toggle").addEventListener("click", () => {
  lang = lang === "vi" ? "en" : "vi";
  applyI18n();
  renderQueue();
  loadHistory();
  loadToolsAndVault();
});

$("#theme-toggle").addEventListener("click", () => {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
});

$("#analyze-btn").addEventListener("click", async () => {
  const url = $("#url-input").value.trim();
  if (!url) return toast("Vui lòng nhập URL");
  try {
    $("#analyze-btn").disabled = true;
    const authVal = $("#opt-auth").value;
    const data = await api("/api/analyze", {
      method: "POST",
      body: JSON.stringify({
        url,
        useVaultCookies: authVal === "vault",
        browser: authVal.startsWith("browser:") ? authVal.split(":")[1] : null,
      }),
    });
    analyzedItems = data.items || [];
    $("#analyze-result").hidden = false;
    $("#analyze-title").textContent = data.title;
    $("#analyze-meta").textContent = `${data.itemCount} mục · Định dạng: ${data.availableQualities.join(", ") || "auto"}`;

    const container = $("#analyze-items");
    container.innerHTML = "";
    for (const item of analyzedItems) {
      const row = document.createElement("div");
      row.className = "item-row";
      const info = document.createElement("div");
      info.className = "item-info";
      const st = document.createElement("strong");
      st.textContent = item.title;
      const sm = document.createElement("small");
      sm.textContent = `${item.uploader || ""} · ${item.url}`;
      info.append(st, sm);
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = I18N[lang].btnAdd;
      btn.onclick = async () => {
        await api("/api/jobs", { method: "POST", body: JSON.stringify(gatherOptions(item.url, item.title)) });
        toast("Đã thêm vào hàng đợi");
      };
      row.append(info, btn);
      container.appendChild(row);
    }
  } catch (err) {
    toast(err.message);
  } finally {
    $("#analyze-btn").disabled = false;
  }
});

$("#quick-queue-btn").addEventListener("click", async () => {
  const url = $("#url-input").value.trim();
  if (!url) return toast("Vui lòng nhập URL");
  try {
    await api("/api/jobs", { method: "POST", body: JSON.stringify(gatherOptions(url)) });
    toast("Đã thêm vào hàng đợi");
    document.querySelector('[data-tab="queue"]').click();
  } catch (err) {
    toast(err.message);
  }
});

$("#enqueue-all-btn").addEventListener("click", async () => {
  for (const item of analyzedItems) {
    await api("/api/jobs", { method: "POST", body: JSON.stringify(gatherOptions(item.url, item.title)) });
  }
  toast(`Đã thêm ${analyzedItems.length} mục vào hàng đợi`);
  document.querySelector('[data-tab="queue"]').click();
});

$("#install-ytdlp-btn").addEventListener("click", async () => {
  try {
    $("#install-ytdlp-btn").disabled = true;
    toast("Đang tải yt-dlp và kiểm tra SHA-256...");
    await api("/api/tools/install-ytdlp", { method: "POST" });
    await loadToolsAndVault();
    toast("yt-dlp đã sẵn sàng!");
  } catch (err) {
    toast(err.message);
  } finally {
    $("#install-ytdlp-btn").disabled = false;
  }
});

$("#save-vault-btn").addEventListener("click", async () => {
  try {
    await api("/api/vault/cookies", { method: "POST", body: JSON.stringify({ cookies: $("#vault-input").value }) });
    $("#vault-input").value = "";
    await loadToolsAndVault();
    toast("Đã mã hóa và lưu Cookie Vault");
  } catch (err) {
    toast(err.message);
  }
});

$("#clear-vault-btn").addEventListener("click", async () => {
  await api("/api/vault/cookies", { method: "DELETE" });
  await loadToolsAndVault();
  toast("Đã xóa Cookie Vault");
});

$("#save-settings-btn").addEventListener("click", async () => {
  await api("/api/settings", {
    method: "PUT",
    body: JSON.stringify({
      outputDir: $("#set-output-dir").value.trim(),
      concurrency: Number($("#set-concurrency").value) || 3,
      minDomainDelayMs: Number($("#set-delay").value) || 2500,
    }),
  });
  toast("Đã lưu cài đặt");
});

$("#history-search").addEventListener("input", loadHistory);
$("#clear-history-btn").addEventListener("click", async () => {
  await api("/api/history", { method: "DELETE" });
  loadHistory();
});

const events = new EventSource("/api/events");
events.addEventListener("job:created", loadJobs);
events.addEventListener("job:updated", loadJobs);
events.addEventListener("job:progress", (e) => {
  const p = JSON.parse(e.data);
  const job = jobs.find((j) => j.id === p.id);
  if (job) {
    job.progress = p.progress;
    job.speed = p.speed;
    job.eta = p.eta;
    renderQueue();
  }
});
events.addEventListener("job:completed", () => {
  loadJobs();
  loadHistory();
});

applyI18n();
loadJobs();
loadToolsAndVault();
