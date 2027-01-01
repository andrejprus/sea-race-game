"use strict";

// This runs before the main dictionaries, profile and renderer are available.
globalThis.SeaRace ??= {};
SeaRace.loading = (() => {
  const loader = document.getElementById("loading");
  let settings;
  try {
    settings = JSON.parse(localStorage.getItem("sea-stack-sprint.profile.v1"))?.settings;
  } catch {
    // Blocked storage and damaged profiles use the same defaults as a new game.
  }
  const stages = ["locales", "race", "craft", "workshop", "scenery", "game", "render", "audio", "ui", "art", "fonts", "ready"];
  const labels = {
    ru: ["Загружаем языки", "Загружаем физику гонки", "Загружаем гидроциклы", "Загружаем мастерскую",
      "Загружаем трассы", "Загружаем режимы игры", "Загружаем графику", "Загружаем звук",
      "Загружаем меню", "Загружаем обложку", "Загружаем шрифты", "Готово"],
    en: ["Loading languages", "Loading race physics", "Loading jet skis", "Loading workshop",
      "Loading courses", "Loading game modes", "Loading graphics", "Loading sound",
      "Loading menu", "Loading artwork", "Loading fonts", "Ready"],
    zh: ["语言", "竞速物理", "摩托艇", "车间", "赛道", "游戏模式", "画面", "音效", "菜单", "封面", "字体", "就绪"],
    ja: ["言語", "物理演算", "水上バイク", "ガレージ", "コース", "ゲームモード", "グラフィック", "サウンド", "メニュー", "背景", "フォント", "準備完了"],
    es: ["Idiomas", "Física", "Motos de agua", "Taller", "Circuitos", "Modos de juego", "Gráficos", "Sonido", "Menú", "Portada", "Fuentes", "Listo"],
    pt: ["Idiomas", "Física", "Motos aquáticas", "Oficina", "Pistas", "Modos de jogo", "Gráficos", "Som", "Menu", "Capa", "Fontes", "Pronto"],
    fr: ["Langues", "Physique", "Scooters des mers", "Atelier", "Circuits", "Modes de jeu", "Graphismes", "Son", "Menu", "Illustration", "Polices", "Prêt"],
    de: ["Sprachen", "Fahrphysik", "Jetskis", "Werkstatt", "Strecken", "Spielmodi", "Grafik", "Ton", "Menü", "Titelbild", "Schriften", "Bereit"],
    id: ["Bahasa", "Fisika balapan", "Jet ski", "Bengkel", "Lintasan", "Mode permainan", "Grafis", "Suara", "Menu", "Sampul", "Fon", "Siap"],
    vi: ["Ngôn ngữ", "Vật lý", "Mô tô nước", "Xưởng", "Đường đua", "Chế độ chơi", "Đồ họa", "Âm thanh", "Menu", "Ảnh bìa", "Phông chữ", "Sẵn sàng"],
    sw: ["Lugha", "Fizikia", "Pikipiki za maji", "Karakana", "Njia za mbio", "Aina za mchezo", "Michoro", "Sauti", "Menyu", "Jalada", "Fonti", "Tayari"],
    ha: ["Harsuna", "Ilimin motsi", "Baburan ruwa", "Wurin gyara", "Hanyoyin tsere", "Salon wasa", "Zane", "Sauti", "Menu", "Hoton bango", "Rubutu", "An shirya"],
    ar: ["اللغات", "فيزياء السباق", "الدراجات المائية", "الورشة", "المسارات", "أنماط اللعب", "الرسومات", "الصوت", "القائمة", "الغلاف", "الخطوط", "جاهز"],
    arz: ["اللغات", "فيزياء السباق", "الجيت سكي", "الورشة", "المسارات", "طرق اللعب", "الجرافيكس", "الصوت", "القائمة", "الغلاف", "الخطوط", "جاهز"],
    ur: ["زبانیں", "ریس کی طبیعیات", "جیٹ اسکی", "ورکشاپ", "ٹریک", "کھیل کے موڈ", "گرافکس", "آواز", "مینو", "سرورق", "فونٹس", "تیار"],
    hi: ["भाषाएँ", "रेस की भौतिकी", "जेट स्की", "वर्कशॉप", "ट्रैक", "गेम मोड", "ग्राफ़िक्स", "ध्वनि", "मेन्यू", "कवर", "फ़ॉन्ट", "तैयार"],
    mr: ["भाषा", "शर्यतीचे भौतिकशास्त्र", "जेट स्की", "कार्यशाळा", "मार्ग", "खेळाचे प्रकार", "ग्राफिक्स", "आवाज", "मेनू", "मुखपृष्ठ", "फॉन्ट", "तयार"],
    bn: ["ভাষা", "রেসের পদার্থবিদ্যা", "জেট স্কি", "ওয়ার্কশপ", "ট্র্যাক", "গেম মোড", "গ্রাফিক্স", "শব্দ", "মেনু", "প্রচ্ছদ", "ফন্ট", "প্রস্তুত"],
    te: ["భాషలు", "రేసు భౌతికశాస్త్రం", "జెట్ స్కీలు", "వర్క్‌షాప్", "ట్రాక్‌లు", "ఆట రకాలు", "గ్రాఫిక్స్", "శబ్దం", "మెనూ", "ముఖచిత్రం", "ఫాంట్లు", "సిద్ధం"],
    pcm: ["Language", "Race physics", "Jet ski", "Workshop", "Race tracks", "Game modes", "Graphics", "Sound", "Menu", "Cover", "Fonts", "E don ready"],
  };
  // Boot diagnostics have to work even when a dictionary or math.js is missing.
  // Register the same two strings with the normal translator after startup.
  const messages = {
    ru: ["Загрузка прервана", "Загрузить снова"],
    en: ["Loading interrupted", "Retry loading"],
    zh: ["加载中断", "重新加载"],
    ja: ["読み込みが中断されました", "再読み込み"],
    es: ["Carga interrumpida", "Volver a cargar"],
    pt: ["Carregamento interrompido", "Carregar novamente"],
    fr: ["Chargement interrompu", "Réessayer"],
    de: ["Laden unterbrochen", "Erneut laden"],
    id: ["Pemuatan terhenti", "Muat ulang"],
    vi: ["Tải bị gián đoạn", "Tải lại"],
    sw: ["Upakiaji umekatizwa", "Pakia tena"],
    ha: ["An katse lodawa", "Sake lodawa"],
    ar: ["توقف التحميل", "إعادة التحميل"],
    arz: ["التحميل وقف", "حمّل تاني"],
    ur: ["لوڈنگ رک گئی", "دوبارہ لوڈ کریں"],
    hi: ["लोडिंग रुक गई", "फिर से लोड करें"],
    mr: ["लोडिंग थांबले", "पुन्हा लोड करा"],
    bn: ["লোড বন্ধ হয়েছে", "আবার লোড করুন"],
    te: ["లోడింగ్ ఆగిపోయింది", "మళ్లీ లోడ్ చేయండి"],
    pcm: ["Loading don stop", "Try load am again"],
  };
  const language = typeof settings?.language === "string" && Object.hasOwn(labels, settings.language) ? settings.language : "ru";
  loader.lang = language;
  loader.dir = "ltr";
  loader.setAttribute("role", "progressbar");
  loader.setAttribute("aria-label", "Sea Stack Sprint");
  loader.translate = false;
  loader.toggleAttribute("data-reduced", settings?.reduced === true);
  loader.innerHTML = `
    <div class="cover-halo" aria-hidden="true"></div>
    <div class="load-sea" aria-hidden="true">
      <canvas width="1338" height="753"></canvas>
    </div>
    <div class="load-status">
      <span class="load-stage" dir="auto"></span>
      <span class="load-percent"><span></span><small>%</small></span>
      <div class="load-track"><i class="load-fill"></i></div>
    </div>
    <div class="load-version"></div>`;
  const version = loader.querySelector(".load-version");
  const stage = loader.querySelector(".load-stage");
  const number = loader.querySelector(".load-percent span");
  const fill = loader.querySelector(".load-fill");

  // Defer executes in document order, even when downloads finish out of order.
  // Count each module once, then the menu art, fonts and the final handoff.
  const scripts = [...document.querySelectorAll("script[defer][src]")];
  const total = scripts.length + 3;
  let completed = scripts.indexOf(document.currentScript) + 1;
  let finished = false;
  let timer;
  function detach() {
    clearTimeout(timer);
    window.removeEventListener("error", failure, true);
    window.removeEventListener("unhandledrejection", failure);
    document.removeEventListener("visibilitychange", watch);
  }
  function watch() {
    clearTimeout(timer);
    if (!finished && !document.hidden) timer = setTimeout(failure, 18000);
  }
  function failure(event) {
    // Images, fonts and other optional resources have their own fallbacks.
    if (finished || (event && event.target !== window && !scripts.includes(event.target))) return;
    finished = true;
    detach();
    loader.setAttribute("role", "alert");
    for (const key of ["aria-valuetext", "aria-valuenow", "aria-label"]) loader.removeAttribute(key);
    loader.toggleAttribute("data-failed", true);
    stage.textContent = messages[language][0];
    const retry = document.createElement("button");
    retry.className = "load-retry";
    retry.type = "button";
    retry.dir = "auto";
    retry.textContent = messages[language][1];
    retry.addEventListener("click", () => location.reload(), { once: true });
    stage.parentNode.append(retry);
    retry.focus({ preventScroll: true });
  }
  window.addEventListener("error", failure, true);
  window.addEventListener("unhandledrejection", failure);
  document.addEventListener("visibilitychange", watch);
  function show(key) {
    if (finished) return;
    watch();
    if (!version.textContent && SeaRace.version) version.textContent = "v" + SeaRace.version;
    const percent = Math.floor(100 * completed / total);
    const label = labels[language][stages.indexOf(key)] + (key === "ready" ? "" : "…");
    const value = label + " " + percent + "%";
    if (loader.getAttribute("aria-valuetext") === value) return;
    if (stage.textContent !== label) stage.textContent = label;
    number.textContent = percent;
    fill.style.width = percent + "%";
    loader.setAttribute("aria-valuenow", percent);
    loader.setAttribute("aria-valuetext", value);
  }
  function next() {
    const path = scripts[completed]?.getAttribute("src") || "";
    const group = path.split("/")[1];
    if (group === "core" || group === "locales") show("locales");
    else if (group === "materials" || path.endsWith("/fleet.js")) show("craft");
    else if (group === "venues" || path.endsWith("/tracks.js") || path.endsWith("/weather.js")) show("scenery");
    else if (/^src\/game\/(water|wave)/.test(path)) show("race");
    else if (group === "app.js" || path.endsWith("/updates.js")) show("ui");
    else show(stages.includes(group) ? group : "game");
  }
  next();
  for (const script of scripts.slice(completed, -1)) {
    script.addEventListener("load", () => {
      completed++;
      next();
    }, { once: true });
  }
  return {
    register() {
      const codes = Object.keys(messages).slice(1);
      const rows = messages.ru.map((key, index) => [key, ...codes.map(code => messages[code][index])]);
      SeaRace.i18n.add(codes, rows);
    },
    menu(art, fonts) {
      // The final script has built the menu. Either remaining asset can finish first.
      completed = scripts.length;
      let waitingForArt = true;
      show("art");
      Promise.allSettled([art]).then(() => {
        waitingForArt = false;
        completed++;
        show("fonts");
      });
      Promise.allSettled([fonts]).then(() => {
        completed++;
        if (waitingForArt) show("art");
      });
    },
    finish() {
      if (finished) return false;
      completed = total;
      show("ready");
      finished = true;
      detach();
      delete SeaRace.loading;
      return true;
    },
  };
})();
