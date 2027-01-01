"use strict";

SeaRace.apk = (() => {
  const installed = location.origin === "https://appassets.androidplatform.net";
  const path = "/downloads/sea-stack-sprint.apk";
  const url = location.protocol === "file:" ? "https://searace.prus.dev" + path : path;
  const label = "Скачать APK";
  const offline = "Гоняй без интернета. Прогресс хранится на телефоне отдельно от браузера.";
  const install = "Открой скачанный файл и подтверди установку в Android.";
  const updates = "Игра проверяет обновления каждый час и сама скачивает новую версию. Android может запросить разрешение на установку.";

  if (installed) document.querySelector('.home-links [data-action="apk"] span:last-child').textContent = "Android";

  function sheet(frame, actions) {
    return frame(
      "Sea Stack Sprint",
      `<div class="apk-cover" aria-hidden="true"><img src="assets/wordmark.svg" alt="" /></div>
       <div class="apk-info" dir="ltr"><b>Android 8.0+</b><span>APK</span><span id="apk-version"></span></div>
       <p>${offline}</p>
       ${installed ? "" : `<p>${install}</p>`}
       <p class="small">${updates}</p>`,
      installed ? "Android" : label,
      installed ? actions("checkApk", "Проверить обновления", "updates", true)
        : actions("downloadApk", label, "download", true),
      "apk-sheet",
    );
  }

  // The first ZIP entry is stored uncompressed by the release tool. Reading a
  // small range keeps version and size in sync even after an APK-only upload.
  async function metadata() {
    if (installed) return (await fetch("/release.json")).json();
    const response = await fetch(url, { headers: { Range: "bytes=0-511" }, cache: "no-store" });
    if (response.status !== 206) throw Error("Range unavailable");
    const bytes = await response.arrayBuffer();
    const header = new DataView(bytes);
    const length = header.getUint16(26, true);
    const offset = 30 + length + header.getUint16(28, true);
    const decode = (from, size) => new TextDecoder().decode(new Uint8Array(bytes, from, size));
    if (decode(30, length) !== "assets/release.json" || header.getUint16(8, true) !== 0)
      throw Error("Unknown APK format");
    const info = JSON.parse(decode(offset, header.getUint32(18, true)));
    info.size = Number(response.headers.get("Content-Range")?.split("/")[1]);
    return info;
  }

  function refreshLanguage(panel) {
    const version = panel.querySelector("#apk-version");
    if (!version?.dataset.version) return;
    const size = Number(version.dataset.bytes);
    const mb = size ? " · " + SeaRace.i18n.decimal(size / 1000000, 2) + " MB" : "";
    version.textContent = "v" + version.dataset.version + mb;
  }

  function check() {
    if (installed) location.assign("/check");
  }

  function bind(panel) {
    const button = panel.querySelector(".primary");
    const version = panel.querySelector("#apk-version");
    let filename = "sea-stack-sprint.apk";
    button.addEventListener("click", () => {
      if (installed) return check();
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
    });
    if (location.protocol === "file:") return;
    metadata().then(({ versionName, size }) => {
      version.dataset.version = versionName;
      if (size) version.dataset.bytes = size;
      if (/^[0-9]{2}\.[0-9]{2}$/.test(versionName)) filename = "sea-stack-sprint-" + versionName + ".apk";
      if (version.isConnected) refreshLanguage(panel);
    }).catch(() => {
      // A server without byte ranges can still serve the download.
    });
  }

  return { sheet, bind, refreshLanguage, installed, check };
})();
