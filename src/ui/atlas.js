"use strict";

// Single source for the course number, flag and country from the starting
// grid through to a replay. Saved races keep the same numeric course IDs.
SeaRace.atlas = (() => {
  const { tracks, calendar, countryName, icon } = SeaRace;
  const { two, number } = SeaRace.ui;
  const serial = (track) => two(track.index + 1);
  function flag(track) {
    return `<img class="host-flag" width="32" height="24" src="assets/flags/${track.country}.svg" alt="" draggable="false">`;
  }
  function host(track) {
    return `<bdi translate="no" class="host-country" data-host="${track.country}">${countryName(track.country)}</bdi>`;
  }
  // Match the photograph, even when the last course played was elsewhere.
  function showLocation() {
    const art = document.getElementById("coverArt");
    const home = document.getElementById("home");
    if (!art || !home) return;
    const place = document.createElement("div");
    place.className = "cover-place";
    place.translate = false;
    place.dir = "ltr";
    home.append(place);
    const splash = place.cloneNode();
    splash.setAttribute("aria-hidden", "true");
    document.getElementById("loading")?.append(splash);

    function render() {
      const index = SeaRace.covers.course(Number(art.dataset.frame));
      const track = tracks[index];
      place.hidden = splash.hidden = !track;
      if (!track) return;
      const title = SeaRace.i18n.t(track.name);
      const country = countryName(track.country);
      const caption = '<span class="cover-locale">' + flag(track) +
        (title === country ? "" : '<bdi>' + country + '</bdi>') +
        '<span class="cover-serial">#' + serial(track) + '</span></span>' +
        '<bdi class="cover-title">' + title + '</bdi>';
      place.innerHTML = caption;
      if (splash.isConnected) splash.innerHTML = caption;
    }
    const observer = new MutationObserver(render);
    observer.observe(art, { attributeFilter: ["data-frame"] });
    observer.observe(document.documentElement, { attributeFilter: ["lang"] });
    render();
  }
  if (typeof document !== "undefined" && SeaRace.covers) showLocation();

  // Pausing to change the language leaves the race and its course mounted.
  // Country names are separate from translated track titles, even for a
  // city-state where the two spellings are identical in the source.
  function refreshLanguage() {
    for (const el of document.querySelectorAll(".host-country[data-host]"))
      el.textContent = countryName(el.dataset.host);
    for (const button of document.querySelectorAll('button[data-option="index"]')) {
      const track = tracks[button.value];
      if (track) button.setAttribute("aria-label", SeaRace.i18n.t("Трасса · " + label(track.index)));
    }
  }
  function label(index) {
    const track = tracks[index];
    return `${serial(track)} · ${track.name} · ${countryName(track.country)}`;
  }
  function name(track, numbered = false) {
    return `<span class="course-id">${numbered ? `<bdi class="course-no" dir="ltr">${serial(track)}</bdi>` : ""}
      ${flag(track)}<span class="course-copy"><b>${track.name}</b>${host(track)}</span></span>`;
  }
  function inline(track) {
    if (track.hydro || !tracks[track.index]) return track.name;
    const course = tracks[track.index];
    return `<span class="course-inline">${flag(course)}<bdi>${track.name}</bdi> · ${host(course)}</span>`;
  }
  const digitSets = ["٠","۰","०","০","౦"];
  function asciiDigit(digit) {
    for (const zero of digitSets) {
      const n = digit.charCodeAt(0) - zero.charCodeAt(0);
      if (n >= 0 && n <= 9) return String(n);
    }
    return digit;
  }
  const normalized = (s) => s.toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f]/g, "").replace(/[٠-٩۰-۹०-९০-৯౦-౯]/g, asciiDigit);
  // A local spelling remains searchable when the interface is in another
  // language. The locale table supplies the names shown to the player.
  const countryAliases = {
    lt: "Lietuva", lv: "Latvija Latviya Latviju Латвию", ee: "Eesti Estonija Estoniya Estoniju Эстонию",
    ua: "Україна Ukraina Ukrainu Украину",
    by: "Белоруссия Белорусия Белоруссию Belorussia Belarusija Belorusija Belorusiju Bielarus",
  };
  const cityAliases = {
    jurmala: "Yurmala", liepaja: "Liepaya", jekabpils: "Йекабпилс Yekabpils",
    tallinn: "Таллинн Tallin", parnu: "Pyarnu", voru: "Вору", viljandi: "Vilyandi",
    kyiv: "Київ Kiev", cherkasy: "Черкаси Cherkassy", kremenchuk: "Кременчук Kremenchug",
    dnipro: "Дніпро Dnepr", zaporizhzhia: "Запоріжжя Zaporizhzhya Zaporozhye Zaporozhie",
    kharkiv: "Харків Kharkov", lviv: "Львів Lvov", vinnytsia: "Вінниця Vinnitsa Vinnytsya",
    mykolaiv: "Миколаїв Nikolaev Mykolayiv", odesa: "Одеса Odessa",
    minsk: "Мінск", vitebsk: "Віцебск Viciebsk Vitsyebsk", polotsk: "Полацк Polatsk Polack",
    mogilev: "Магілёў Mahiliou Mahilioŭ Mogilyov", gomel: "Homiel Homel",
    bobruisk: "Бабруйск Babruisk Babruysk Bobruysk", pinsk: "Пінск", brest: "Брэст", grodno: "Гродна Hrodna",
  };
  function searchIndex() {
    // Match a whole place before matching fragments of a cup title. For
    // example, "Гродно" is one city, "От Гомеля до Гродно" is a full cup.
    const exact = new Map();
    const text = tracks.map(({ id, index, name, country, cup }) => {
      const aliases = [countryAliases[country], cityAliases[id]].filter(Boolean).join(" ").split(" ");
      const labels = [id, name, SeaRace.i18n.t(name), country, countryName(country),
        countryName(country,"ru"), countryName(country,"en"), ...aliases].filter(Boolean).map(normalized);
      for (const word of labels) {
        if (!exact.has(word)) exact.set(word,new Set());
        exact.get(word).add(index);
      }
      return labels.join(" ") + " " + normalized(calendar[cup].name + " " + SeaRace.i18n.t(calendar[cup].name));
    });
    return query => {
      const whole = exact.get(query);
      if (whole) return i => whole.has(i);
      const parts = query.split(/\s+/);
      return i => parts.every(part => /^#?\d+$/.test(part)
        ? i + 1 === Number(part.replace("#","")) : text[i].includes(part));
    };
  }
  function pageButton(t) {
    const group = tracks.slice(t.index,t.index+10);
    const range = serial(t) + "–" + (t.index+group.length);
    const button = '<button type="button" data-start="' + t.index + '"';
    if (!group.every(track => track.country === t.country)) return button + ">" + range + "</button>";
    const label = countryName(t.country) + " · " + range;
    return button + ' class="country-jump" aria-label="' + label + '">' +
      flag(t) + host(t) + '<bdi dir="ltr">' + range + '</bdi></button>';
  }
  function row(track, selected, config, profile) {
    const id = track.index;
    const weather = SeaRace.weather.presets[track.weather];
    return `<button type="button" role="option" tabindex="-1" data-choice="${id}" aria-selected="${id === selected}">
      ${name(track,true)}
      <span class="course-sky" aria-label="${weather.name}">${SeaRace.Choices.weatherIcon(track.weather,18)}</span>
      ${SeaRace.Choices.silhouette(id,config,profile)}${icon("check",16)}</button>`;
  }
  // Draw only the inspected route at full size. The list uses lightweight
  // spline outlines, so opening the atlas does not compile every physics mesh.
  function chart(track, config, profile) {
    const id = track.index;
    const weather = SeaRace.weather.presets[track.weather];
    const route = SeaRace.venues?.get(track.id);
    const sprint = route?.sprint && config.sprint && config.mode !== "demo";
    const length = SeaRace.lapLength(id,config.difficulty,config.mode === "demo") *
      (sprint ? route.span[1] - route.span[0] : 1);
    return `<div class="chart-heading">
        <bdi dir="ltr">${serial(track)} <span>/ ${tracks.length}</span></bdi>
        <span>${calendar[track.cup].name}</span>
      </div>
      <div class="chart-map" aria-hidden="true">
        <div class="chart-compass"></div>
        ${SeaRace.Choices.silhouette(id,config,profile)}
      </div>
      <div class="chart-title">${flag(track)}<div><h4>${track.name}</h4>${host(track)}</div></div>
      <div class="chart-info">
        <span>${icon("flag",18)}<bdi>${number(length)} м</bdi></span>
        <span>${SeaRace.Choices.weatherIcon(track.weather,19)}${weather.name} · ${SeaRace.i18n.decimal(weather.wind)} м/с</span>
      </div>
      ${id < 50 ? '<small class="chart-note">Вымышленная трасса</small>' : ""}`;
  }
  const magnifier = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2.2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>`;

  function open(chooser, anchor) {
    const config = chooser.app.preview?.config ?? chooser.app.routeOptions;
    const selected = Number(anchor.value);
    const d = chooser.dialog = document.createElement("dialog");
    d.id = "options";
    d.className = "atlas race-options track-picker";
    d.setAttribute("aria-labelledby","option-title");
    anchor.setAttribute("aria-expanded","true");
    anchor.setAttribute("aria-controls",d.id);
    // Keep the search terms out of HTML. Only trusted static catalog data is rendered.
    const matches = searchIndex();
    const pages = tracks.filter(t => t.index % 10 === 0);
    const {profile} = chooser.app;
    const hint = SeaRace.i18n.t("Город, страна или номер");
    d.innerHTML = `<header>
        <h3 id="option-title">${icon("pin",22)}Выбор трассы</h3>
        <div class="chart-find">${magnifier}
          <input type="search" dir="auto" autocomplete="off" spellcheck="false" enterkeyhint="search"
            aria-label="${hint}" placeholder="${hint}" aria-controls="course-list" maxlength="64">
          <output aria-live="polite"></output>
          <button type="button" aria-label="Сбросить поиск" hidden>${icon("close",16)}</button>
        </div>
        <button type="button" class="dismiss" aria-label="Закрыть">${icon("close",21)}</button>
      </header>
      <nav aria-label="Трасса" dir="ltr">${pages.map(pageButton).join("")}</nav>
      <div class="chart-body">
        <aside aria-hidden="true"></aside>
        <div class="choice-list" id="course-list" role="listbox" aria-label="Трасса">
          ${tracks.map(t => row(t,selected,config,profile)).join("")}
        </div>
        <p role="status" hidden>Ничего не найдено</p>
      </div>`;
    document.body.append(d);
    const list = d.querySelector(".choice-list"), nav = d.querySelector("nav");
    const rows = [...list.children], pagesUI = [...nav.children];
    const input = d.querySelector("input"), reset = d.querySelector(".chart-find button");
    const count = d.querySelector("output"), aside = d.querySelector("aside");
    const empty = d.querySelector("p");
    let inspected = null, current = null, visible = rows;
    const entries = tracks.map(t => [String(t.index),t.name]);
    if (SeaRace.VenueUI?.filter && config.mode !== "demo") {
      // A city can be selected before the first region has been chosen.
      chooser.region ??= "all";
      chooser.filter = SeaRace.VenueUI.filter(chooser,d,entries,rows,nav);
      input.setAttribute("aria-controls",list.id);
    }
    const available = () => chooser.filter?.buttons.filter(el => !el.hidden) ?? visible;
    function inspect(item) {
      if (!item || item === inspected || !rows.includes(item)) return;
      inspected?.classList.remove("inspected");
      inspected = item;
      item.classList.add("inspected");
      aside.innerHTML = chart(tracks[item.dataset.choice],config,profile);
      SeaRace.i18n.refresh(aside);
    }
    function mark(page) {
      if (page === current) return;
      current?.removeAttribute("aria-current");
      current = page;
      page?.setAttribute("aria-current","true");
    }
    function focus(item, block = "nearest") {
      if (!item) return;
      inspect(item);
      item.focus({preventScroll:true});
      item.scrollIntoView({block});
    }
    function search() {
      const query = normalized(input.value).trim();
      const match = matches(query);
      visible = rows.filter((item,i) => {
        item.hidden = !match(i);
        return !item.hidden && item.isConnected;
      });
      reset.hidden = !input.value;
      nav.hidden = !!query || !!chooser.filter && chooser.region !== "all";
      empty.hidden = !!visible.length;
      aside.hidden = !visible.length;
      count.textContent = query ? visible.length + " / " + rows.length : rows.length;
      inspect(visible[0]);
      list.scrollTop = 0;
    }
    input.oninput = search;
    if (chooser.filter) {
      const field = input.parentElement;
      const sync = () => {
        field.hidden = d.querySelector("[data-region-filter]").getAttribute("aria-expanded") === "true";
        input.value = "";
        rows.forEach(item => item.hidden = false);
        empty.hidden = true;
        aside.hidden = false;
        if (!field.hidden) {
          visible = chooser.filter.buttons;
          count.textContent = visible.length;
          inspect(visible.find(el => el.matches(":focus")) ?? visible[0]);
        }
      };
      d.querySelector("[data-region-filter]").addEventListener("click",sync);
      const {select,cancel} = chooser.filter;
      chooser.filter.select = key => { if (!select(key)) return false; sync(); return true; };
      chooser.filter.cancel = () => { if (!cancel()) return false; sync(); return true; };
      sync();
    }
    reset.onclick = () => {
      input.value = "";
      search();
      input.focus();
    };
    list.addEventListener("focusin", e => inspect(e.target.closest("[data-choice]")));
    list.onpointermove = e => {
      if (e.pointerType === "mouse") inspect(e.target.closest("[data-choice]"));
    };
    list.onscroll = () => {
      if (nav.hidden) return;
      const middle = list.scrollTop + list.clientHeight / 2;
      mark(pagesUI.filter((_,i) => rows[i*10].offsetTop <= middle).at(-1) || pagesUI[0]);
    };
    nav.onclick = (e) => {
      const link = e.target.closest("[data-start]");
      if (link) {
        focus(rows[link.dataset.start],"start");
        chooser.app.audio.play("select");
      }
    };
    function accept(item) {
      if (!item) return;
      if (chooser.filter?.select(item.dataset.choice)) return;
      chooser.close();
      chooser.choose(anchor,"index",item.dataset.choice);
    }
    d.onclick = (e) => {
      if (e.target.closest(".dismiss")) return chooser.close();
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          chooser.close();
        return;
      }
      if (e.target.closest(".choice-list")) accept(e.target.closest("[data-choice]"));
    };
    d.oncancel = (e) => {
      e.preventDefault();
      if (!chooser.filter?.cancel()) chooser.close();
    };
    d.onkeydown = (e) => {
      e.stopPropagation();
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (!chooser.filter?.cancel()) chooser.close();
        return;
      }
      const typing = e.target === input;
      if (typing && e.key === "Enter") {
        e.preventDefault();
        accept(visible[0]);
        return;
      }
      if (typing && !["ArrowDown","ArrowUp"].includes(e.key)) return;
      const choices = available();
      const i = choices.indexOf(e.target), n = choices.length;
      const region = d.querySelector("[data-region-filter]");
      if (region && !typing && e.key === "ArrowUp" && i === 0) {
        e.preventDefault();
        region.focus();
        return;
      }
      const step = Math.max(1,Math.floor(list.clientHeight / (visible[0]?.offsetHeight || 60)) - 1);
      const next = {
        ArrowUp: i <= 0 ? n - 1 : i - 1, ArrowDown: (i+1) % n,
        ArrowLeft: Math.max(0,i-10), ArrowRight: Math.min(n-1,i+10),
        Home: 0, End: n-1, PageUp: Math.max(0,i-step), PageDown: Math.min(n-1,i+step),
      }[e.key];
      if (Number.isInteger(next)) {
        e.preventDefault();
        focus(choices[next]);
      } else if (e.key.length === 1 && e.key !== " " && !input.parentElement.hidden) {
        e.preventDefault();
        input.focus();
        input.value += e.key;
        search();
      }
    };
    count.textContent = visible.length;
    SeaRace.i18n.refresh(d);
    d.showModal();
    focus(rows[selected],"center");
    list.onscroll();
  }

  return { flag, host, name, inline, label, open, refreshLanguage };
})();
