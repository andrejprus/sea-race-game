"use strict";

SeaRace.VenueUI = (() => {
  const regions = {
    T01: "Тропики", T02: "Арктические льды", T03: "Вулканы", T04: "Каналы Венеции",
    T05: "Мегаполисы", T06: "Затопленный город", T07: "Джунгли Амазонки", T08: "Морские базы",
    T09: "Промышленные порты", T10: "Фьорды", T11: "Пустыни", T12: "Подземные воды",
    T13: "Пиратские острова", T14: "Японские сады", T15: "Город будущего", T16: "Заброшенный мир",
    T17: "Курорты", T18: "Горные озёра", T19: "Открытый океан", T20: "Фантастика",
  };
  const waters = {
    tropical: "Тропическая вода", ocean: "Океанская вода", arctic: "Арктическая вода",
    river: "Речная вода", swamp: "Болотная вода", alpine: "Горное озеро",
    volcanic: "Вулканическая вода", industrial: "Вода порта", desert: "Вода оазиса",
    cave: "Пещерная вода", bio: "Светящаяся вода", neon: "Неоновые блики",
    salt: "Солёное озеро", storm: "Штормовое море", glacier: "Ледниковая вода", city: "Ночная гавань",
  };
  const risks = {
    crossflow: "Поперечный поток", shoal: "Мелководье", ferry: "Паромная переправа",
    current: "Течение", lock: "Водяной шлюз", gust: "Порыв", logs: "Плавучие брёвна",
    falls: "Водяная завеса", ice: "Раскол льда", swell: "Длинная волна",
    geyser: "Гейзеры", waves: "Встречные волны", cannon: "Водяная пушка", barge: "Проход баржи",
    jets: "Боковые струи", jumps: "Серия прыжков", tide: "Приливный поток",
    wake: "Кильватер", rapids: "Водные пороги", low: "Низкий свод", wind: "Боковой ветер",
    algae: "Заросли водорослей", fog: "Туман", bridge: "Разводной мост", cargo: "Контейнеры",
    fragile: "Хрупкий трамплин", rotor: "Поворотная платформа", oil: "Нефтяное пятно",
    steam: "Клубы пара", slalom: "Узкий слалом", vortex: "Водоворот", pontoon: "Наклонный понтон",
    mobile: "Подвижный трамплин", drop: "Перепад высоты", bend: "Крутой поворот",
  };

  const venueAt = (index) => SeaRace.venues.get(SeaRace.tracks[index].id);
  const known = (venue, profile) => !venue.secret || !!profile?.data?.discoveries?.[venue.id];
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");
  const lit = (n) => {
    const channel = (shift) => Math.round(108 + 0.56 * ((n >> shift) & 255));
    return `rgb(${channel(16)},${channel(8)},${channel(0)})`;
  };
  const glyph = (d, name) =>
    `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const fork = glyph("M6 22V2M2 6l4-4 4 4M6 18l14-14m-7 0h7v7", "fork");
  const caution = glyph("M12 3 2 21h20ZM12 10v4m0 3v.1", "caution");
  const direction = glyph("M5 18V8a3 3 0 0 1 3-3h12m-5-4 5 4-5 4M2 18h6v4H2Z", "stage");
  const sprintTitle = (config) => config.reverse ? "Спринт B–A" : "Спринт A–B";

  function landmark(index, className = "choice-landmark") {
    const venue = venueAt(index);
    if (!venue) return "";
    const outline = SeaRace.monuments.silhouette(venue.id);
    if (!outline) return "";
    return `<svg class="${className}" viewBox="0 0 100 64" aria-hidden="true">
      <circle cx="66" cy="26" r="23" fill="${hex(venue.trim)}" fill-opacity=".72"/>
      <path d="${outline}" fill="${lit(venue.ground)}" fill-rule="evenodd"/>
      <path d="M1 59H99M14 63H86" stroke="#81e7e8" stroke-linecap="round" stroke-width="2"/>
    </svg>`;
  }

  function card(config, profile) {
    if (config.mode === "demo") return "";
    const venue = venueAt(config.index);
    if (!venue) return "";
    const sprint = venue.sprint && (config.mode === "single" || config.mode === "trial");
    const route = SeaRace.routePreview(config.index, config.reverse, config.difficulty, !!config.sprint);
    const side = known(venue, profile) && route.branch.length > 0;
    const { icon } = SeaRace;
    return `<section class="venue-card" data-venue="${venue.id}" aria-label="${regions[venue.region]}">
        ${landmark(config.index, "venue-landmark")}
        <div>
          <strong>${regions[venue.region]}</strong>
          <div class="venue-traits">
            <span>${icon("wave", 16)}${waters[venue.water]}</span>
            <span>${caution}${risks[venue.mechanic]}</span>
            ${side ? `<span class="${route.side < 0 ? "left" : "right"}">${fork}Боковые пути · 1</span>` : ""}
            ${venue.alternating && !config.sprint && config.laps > 1 ? `<span>${icon("flag", 16)}Смена по кругам</span>` : ""}
          </div>
        </div>
        ${sprint ? `<button type="button" class="venue-sprint${config.reverse ? " reverse" : ""}" data-action="sprint"
          aria-pressed="${!!config.sprint}">
          ${direction}<span>${sprintTitle(config)}</span><i aria-hidden="true"></i>
        </button>` : ""}
      </section>`;
  }


  // Switch the listbox children without changing index values. The controller,
  // keyboard search and taps all work on the same visible rows.
  function filter(chooser, dialog, entries, buttons, jumps) {
    const list = dialog.querySelector(".choice-list");
    const groups = new Map(SeaRace.venues.regions.map((key) => [key, []]));
    for (const [index] of entries) groups.get(venueAt(index)?.region)?.push(index);
    const options = [["all", "Все регионы"], ...SeaRace.venues.regions.map((key) => [key, regions[key]])];
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.dataset.regionFilter = "";
    list.id = "venue-list";
    trigger.setAttribute("aria-controls", list.id);
    trigger.setAttribute("aria-haspopup", "listbox");
    dialog.querySelector("header").firstElementChild.replaceWith(trigger);
    const selected = list.querySelector('[aria-selected="true"]');
    if (venueAt(selected.dataset.choice)?.region !== chooser.region) chooser.region = "all";

    function title(expanded) {
      trigger.setAttribute("aria-expanded", expanded);
      trigger.innerHTML = `${SeaRace.icon("pin", 19)}
        <span><span id="option-title">${expanded ? "Регион" : "Трасса"}</span>
          <b>${regions[chooser.region] || "Все регионы"}</b></span>
        ${glyph("M5 8l7 7 7-7", "chevron")}`;
      jumps.hidden = expanded || chooser.region !== "all";
      list.setAttribute("aria-label", expanded ? "Регион" : "Трасса");
    }

    function focus() {
      chooser.search = "";
      SeaRace.i18n.refresh(dialog);
      chooser.place();
      const first = list.querySelector('[aria-selected="true"]') || list.firstElementChild;
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: "center" });
    }
    function tracks(region, initial = false) {
      chooser.region = region;
      title(false);
      if (region === "all") {
        if (!initial) list.replaceChildren(...buttons);
      } else list.replaceChildren(...groups.get(region).map((id) => buttons[id]));
      if (!initial) focus();
    }
    tracks(chooser.region, true);
    const choosing = () => trigger.getAttribute("aria-expanded") === "true";
    const cancel = () => {
      if (!choosing()) return false;
      tracks(chooser.region);
      return true;
    };
    trigger.onclick = () => {
      if (cancel()) return;
      title(true);
      list.innerHTML = options.map(([key, name]) => {
        const ids = groups.get(key);
        const venue = ids && venueAt(ids[0]);
        const swatch = venue ? `<svg class="region-swatch" viewBox="0 0 44 26" aria-hidden="true">
          <circle cx="29" cy="8" r="7" fill="${hex(venue.trim)}"/>
          <path d="M1 20 14 3 22 11 27 8 43 20Z" fill="${hex(venue.ground)}"/>
          <path d="M1 15Q12 11 22 15T43 15V24H1Z" fill="${hex(venue.sea)}"/>
          <path d="M1 15Q12 11 22 15T43 15" fill="none" stroke="#abffff" stroke-width="1.5"/>
          </svg>` : `<span class="region-all">${SeaRace.icon("pin", 22)}</span>`;
        return `<button type="button" role="option" data-choice="${key}" aria-selected="${key === chooser.region}">
          ${swatch}<span>${name}<bdi>${ids?.length ?? entries.length}</bdi></span>${SeaRace.icon("check", 18)}</button>`;
      }).join("");
      focus();
    };
    return {
      cancel,
      select(key) {
        if (!choosing()) return false;
        tracks(key);
        return true;
      },
      get buttons() { return [...list.children]; },
    };
  }


  const credited = (player) => Math.max(0, Math.min(player.progress, player.returnAt ?? Infinity));
  function remaining({ track, player }) {
    const progress = credited(player);
    let distance = track.finishDistance - progress;
    // The rank uses equivalent stations, but once the fork is locked the
    // distance to travel includes the actual remaining metres of channel B.
    const fork = player.lapPath === "B" && forkAt(track);
    if (fork && progress >= fork.split && progress < fork.merge)
      distance += (fork.merge - progress) * (fork.ratio - 1);
    return (distance > 0 ? Math.max(1, Math.round(distance)) : 0) + " м";
  }
  const distanceOnLap = (track, progress) =>
    track.sprint ? progress : progress - Math.floor(progress / track.length) * track.length;
  const forkAt = (track) => track.plan?.alternatives[0] ?? track.branch;
  // A closing channel stays open for riders already between the banks.
  // The cue and the cross on the entry describe permission to enter.
  const entryClosed = (route) => (route?.entryOpen ?? route?.open) === false;

  function point(track, rider, distance) {
    // A missed checkpoint may be back on B after the rider has merged.
    if (rider.edgeId === "B" || rider.lapPath === "B" && distance <= rider.progress) {
      const fork = forkAt(track);
      const local = distanceOnLap(track, distance);
      if (fork && local >= fork.split && local <= fork.merge) return track.routePath("B", distance);
    }
    return track.path(track.sprint ? Math.min(distance, track.finishDistance) : distance);
  }

  // Steering distances are in physical metres. Convert only the part before
  // the merge. After it, one metre of travel is again one metre of progress.
  function ahead(track, rider, metres) {
    const fork = rider.edgeId === "B" && forkAt(track);
    if (fork) {
      const local = distanceOnLap(track, rider.progress);
      if (local >= fork.split && local < fork.merge) {
        const through = Math.min(fork.merge - local, metres / fork.ratio);
        metres += through * (1 - fork.ratio);
      }
    }
    return point(track, rider, rider.progress + metres);
  }

  // Distances passed to routePath are directional official progress. The section
  // endpoints are shared, so the two lines cannot miss each other at the join.
  function lines(track) {
    const length = track.finishDistance ?? track.length;
    const fork = forkAt(track);
    const sample = (start, end, side) => {
      const count = Math.max(1, Math.ceil((end - start) / 4));
      return Array.from({ length: count + 1 }, (_, i) => {
        const d = start + (end - start) * i / count;
        return side ? track.routePath("B", d) : track.path(d);
      });
    };
    const main = sample(0, length, false);
    // The full plan also knows physical heights and samples the B channel
    // by its own arc length. Demo tracks have no plan and remain single-line.
    const channel = (id) => track.plan?.edges.find((edge) => edge.id === id)?.sampleTable;
    const branch = fork ? channel("B") ?? sample(fork.split, fork.merge, true) : [];
    const through = fork ? channel("M") ?? sample(fork.split, fork.merge, false) : [];
    return { main, branch, through, length, fork, crossings: crossings(through, branch) };
  }

  // For grade-separated crossings leave a dark gap under the upper channel.
  function crossings(main, branch) {
    const raised = [];
    for (let i = 1; i < main.length; i++) {
      const a = main[i - 1], b = main[i];
      const dx = b.x - a.x, dz = b.z - a.z;
      for (let j = 1; j < branch.length; j++) {
        const c = branch[j - 1], d = branch[j];
        const sx = d.x - c.x, sz = d.z - c.z;
        const denominator = dx * sz - dz * sx;
        if (Math.abs(denominator) < 1e-6) continue;
        const t = ((c.x - a.x) * sz - (c.z - a.z) * sx) / denominator;
        const u = ((c.x - a.x) * dz - (c.z - a.z) * dx) / denominator;
        if (t <= 0 || t > 1 || u <= 0 || u > 1) continue;
        const level = (p) => p.y ?? p.level ?? 0;
        const gap = level(a) * (1 - t) + level(b) * t - level(c) * (1 - u) - level(d) * u;
        if (Math.abs(gap) < 2) continue;
        raised.push({ x: a.x + dx * t, z: a.z + dz * t, yaw: gap > 0 ? b.yaw : d.yaw, branch: gap < 0 });
      }
    }
    return raised;
  }

  function project(points, w, h, reserve = 0) {
    const xs = points.map((p) => p.x), zs = points.map((p) => p.z);
    const x = Math.min(...xs), z = Math.min(...zs);
    const width = Math.max(...xs) - x, height = Math.max(...zs) - z;
    const zoom = Math.min(w / (width + reserve), h / (height + reserve));
    return (p) => [-(p.x - x - width / 2) * zoom, -(p.z - z - height / 2) * zoom];
  }


  // Cache a single background per map. Changes of lap, entry status or
  // chosen line repaint it once. Boat motion only updates the foreground.
  function background(canvas, track, profile) {
    const { width: w, height: h } = canvas;
    const diagram = lines(track);
    const { main, branch, through, fork, length } = diagram;
    const layer = document.createElement("canvas");
    layer.width = w;
    layer.height = h;
    const ctx = layer.getContext("2d");
    ctx.lineJoin = "round";
    const venue = fork && venueAt(track.index);
    // The setup card never shows riders. In play leave the full runoff
    // and the icon radius free at each edge, including the far side of B.
    const reserve = canvas.id === "route" ? 0 : 2 * (track.waterWidth ?? track.width);
    const fit = project(main.concat(branch), w - 52, h - 52, reserve);
    const pos = (p) => {
      const [x, y] = fit(p);
      return [w / 2 + x, h / 2 + y];
    };
    const orient = (p) => {
      ctx.save();
      ctx.translate(...pos(p));
      ctx.rotate(-p.yaw);
    };
    // Small previews have the same topology as the HUD. Narrower outlines
    // keep the water gap readable when a branch hugs the main channel.
    const k = Math.min(1, w / 424);
    const stroke = (width, color) => {
      ctx.lineWidth = width * k;
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    const edge = (points, side, active, closed) => {
      ctx.beginPath();
      for (const p of points) ctx.lineTo(...pos(p));
      if (!side && !track.sprint) ctx.closePath();
      stroke(side ? 16 : 21, "#02142a");
      stroke(side ? 10 : 14, side ? (closed ? "#b3b0a7" : "#ffbc57") : "#96eaff");
      stroke(side ? 6 : 8, side ? "#855218" : "#24789b");
      if (active) stroke(5, "#fff");
      else if (side && !closed) {
        ctx.setLineDash([9 * k, 6 * k]);
        stroke(3, "#ffdc86");
        ctx.setLineDash([]);
      }
    };
    const arrow = (p, blocked = false) => {
      orient(p);
      if (blocked) ctx.scale(1.45, 1.45);
      ctx.beginPath();
      if (blocked) {
        ctx.moveTo(-8, -8); ctx.lineTo(8, 8);
        ctx.moveTo(-8, 8); ctx.lineTo(8, -8);
      } else {
        ctx.moveTo(-8, 4); ctx.lineTo(0, -6); ctx.lineTo(8, 4);
      }
      stroke(10, "#031728");
      stroke(5, blocked ? "#ff7762" : "#fff");
      ctx.restore();
    };
    const ramp = (p) => {
      orient(p);
      ctx.beginPath();
      ctx.moveTo(-10, 6); ctx.lineTo(0, -11); ctx.lineTo(10, 6); ctx.lineTo(0, 2);
      ctx.closePath();
      stroke(4, "#2b1425");
      ctx.fillStyle = "#ff9124";
      ctx.fill();
      ctx.restore();
    };
    const finish = (p) => {
      orient(p);
      ctx.fillStyle = "#081328";
      ctx.fillRect(-18, -10, 36, 20);
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 4; i++) ctx.fillRect(8 * i - 16, i % 2 ? 0 : -8, 8, 8);
      ctx.restore();
    };
    let previous;
    function draw(rider, route) {
      const travelledB = rider?.edgeId === "B" || rider?.lapPath === "B";
      const visible = fork && (known(venue, profile) || travelledB);
      const closed = visible && entryClosed(route);
      const at = rider && distanceOnLap(track, rider.progress);
      const side = visible && travelledB;
      const chosen = visible && rider && !side && at > fork.split && at < fork.merge;
      const state = (visible ? 1 : 0) | (closed ? 2 : 0) | (side ? 4 : 0) | (chosen ? 8 : 0);
      if (state === previous) return layer;
      previous = state;
      ctx.clearRect(0, 0, w, h);
      edge(main);
      if (visible) {
        edge(branch, true, side, closed && !side);
        if (chosen) {
          ctx.beginPath();
          for (const p of through) ctx.lineTo(...pos(p));
          stroke(5, "#fff");
        }
        for (const p of diagram.crossings) {
          orient(p);
          ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -14);
          stroke(18, "#02142a");
          stroke(9, p.branch ? "#ffbc57" : "#96eaff");
          ctx.restore();
        }
        arrow(branch[Math.round((branch.length - 1) * 0.25)], closed);
        arrow(branch[Math.round((branch.length - 1) * 0.76)]);
      }
      for (const p of track.ramps || []) {
        if (track.sprint && (p.distance < 0 || p.distance >= length)) continue;
        if (p.edgeId !== "B" || visible) ramp(p);
      }
      orient(main[0]);
      ctx.fillStyle = "#fff";
      ctx.fillRect(-14, -4, 28, 8);
      ctx.restore();
      arrow(track.path(length * 0.083));
      if (track.sprint) finish(main.at(-1));
      return layer;
    }
    return { draw, pos };
  }


  function chart({ track, race, player, profile }) {
    const { main, branch, length, fork, crossings } = lines(track);
    const travelledB = player.edgeId === "B" || player.lapPath === "B";
    const visible = fork && (known(venueAt(track.index), profile) || travelledB);
    const closed = visible && entryClosed(race.route);
    const boats = race.racers.filter((r) => r.finishTime === null);
    const projectPoint = project(main.concat(visible ? branch : [], boats), 380, 224);
    const coord = (p) => projectPoint(p).map((v) => v.toFixed(2)).join(",");
    const pose = (p) => `translate(${coord(p)}) rotate(${-p.yaw * 180 / Math.PI})`;
    const points = (list) => list.map(coord).join(" ");
    const distance = credited(player);
    const lap = race.knockout ? Math.floor(distance / length) : Math.max(0, player.lap - 1);
    const travelled = Math.max(0, Math.min(length, distance - lap * length));
    const steps = Math.ceil(travelled / 4);
    const path = Array.from({ length: steps + 1 }, (_, i) => {
      const d = travelled * i / Math.max(steps, 1);
      return travelledB ? track.routePath("B", d) : track.path(d);
    });
    const rivals = boats.filter((b) => b !== player).map((b) =>
      `<circle transform="translate(${coord(b)})" r="5" fill="${SeaRace.profile.rivals[b.id - 1]}" stroke="#052037" stroke-width="2"/>`
    );
    const arrow = (p) => `<path transform="${pose(p)}" d="M-5 3 0-3 5 3" stroke="#085069" stroke-width="3"/>`;
    const arrows = [0.19, 0.47, 0.76].map((p) => arrow(track.path(length * p)));
    const other = visible && branch[Math.round((branch.length - 1) * 0.24)];
    const flag = coord(main.at(-1));
    return `<svg class="pause-route" role="img" aria-label="Маршрут" viewBox="-228 -151 456 296">
      <g fill="none" stroke-linejoin="round">
        <polyline id="pause-course" points="${points(main)}"/>
        <use href="#pause-course" stroke="#041729" stroke-width="18"/>
        <use href="#pause-course" stroke="#5bf5fa" stroke-width="8"/>
        ${visible ? `<polyline class="pause-branch" points="${points(branch)}"
          stroke="${closed && player.edgeId !== "B" ? "#aea99c" : "#ffbc57"}" stroke-width="6" stroke-dasharray="9 3"/>` : ""}
        <polyline points="${points(path)}" stroke="white" stroke-width="6"/>
        ${visible ? crossings.map((p) => `<g transform="${pose(p)}">
          <path d="M0 -9V9" stroke="#041729" stroke-width="13"/>
          <path d="M0 -9V9" stroke="${p.branch ? "#ffbc57" : "#5bf5fa"}" stroke-width="7"/>
        </g>`).join("") : ""}
        ${arrows.join("")}
        ${visible ? closed
          ? `<path transform="${pose(other)}" d="M-5 -5L5 5M-5 5 5-5" stroke="#ff6c5a" stroke-width="4"/>`
          : arrow(other) : ""}
        ${visible ? arrow(branch[Math.round((branch.length - 1) * 0.76)]) : ""}
      </g>
      ${track.sprint ? `<path transform="${pose(main[0])}" d="M-9 0H9" stroke="#fff" stroke-width="4"/>` : ""}
      <g transform="translate(${flag}) scale(${projectPoint(main.at(-1))[0] < 0 ? -1 : 1} 1)">
        <path d="M0 0 15-15V-35" stroke="#fff" stroke-width="2" fill="none"/>
        <path d="M15-35h18v12H15z" fill="#fff"/>
        <path d="M15-35h6v6h-6zM27-35h6v6h-6zM21-29h6v6h-6z" fill="#092135"/>
      </g>
      ${rivals.join("")}
      <g class="pause-pilot" transform="${pose(player)}">
        <circle r="23" fill="#ff952938" stroke="#ffb365" stroke-width="1.5"/>
        <circle r="17" fill="#062039" stroke="white" stroke-width="2"/>
        <path d="M0-11 9 10 0 6-9 10Z" fill="#ff9126" stroke="#ffb44d" stroke-linejoin="round" stroke-width="2"/>
      </g>
    </svg>`;
  }


  const low = glyph("M2 9V4h20v5M3 19l7-9 5 7m-1-6 7 9m0-9-7 9", "low");
  const signs = {
    fork: ["Развилка", fork],
    covered: ["Развилка · Без прыжка", fork + low],
    closed: ["Вход закрыт", glyph("M6 22V2M2 6l4-4 4 4M6 18l7-7m1-8 7 7M14 10l7-7", "closed")],
    merge: ["Слияние путей", glyph("M6 22V2M2 6l4-4 4 4M6 10l14 12", "merge")],
    low: ["Без прыжка", low],
  };

  function decision({ track, player, race, profile }) {
    const fork = forkAt(track);
    if (!fork || player.finishTime != null) return;
    const venue = venueAt(track.index);
    const branch = player.edgeId === "B";
    if (!branch && !known(venue, profile)) return;
    const d = distanceOnLap(track, player.progress);
    const approach = fork.split - d;
    const exit = fork.merge - d;
    if (exit <= 0) return;
    const v = Math.max(12, player.speed || 0);
    if (approach > 0) {
      // Follow the physical warning. A faster-than-design approach can require
      // an earlier cue, using the same lateral shift and wet braking model.
      const shift = (track.widthAt?.(fork.split) ?? track.width) * 0.6;
      const lead = Math.min(fork.split * 0.85,
        Math.max(48, fork.warning ?? 0, SeaRace.plans.visibilityDistance(v, shift)));
      if (approach > lead) return;
      const open = fork.clearance <= 9 ? "covered" : "fork";
      return { kind: entryClosed(race.route) ? "closed" : open, left: fork.side < 0, distance: approach };
    }
    // Closed to new entries can still mean occupied. Keep the merge cue
    // until the last rider leaves, then let the ordinary turn arrow return.
    if (!branch && race.route?.open === false) return;
    const distance = branch && fork.length ? exit * fork.length / (fork.merge - fork.split) : exit;
    if (distance <= Math.min(68, v * 1.6)) return { kind: "merge", left: fork.side < 0, distance };
    if (branch && -approach < Math.max(30, 1.2 * v) && fork.clearance <= 9) {
      return { kind: "low", left: false };
    }
  }

  function sign(hud, cue) {
    const { guidance, distance } = hud;
    if (!cue) {
      if (guidance.dataset.junction) {
        delete guidance.dataset.junction;
        guidance.querySelector(".junction").remove();
      }
      return;
    }
    const [label, svg] = signs[cue.kind];
    if (guidance.dataset.junction !== cue.kind) {
      guidance.dataset.junction = cue.kind;
      guidance.querySelector(".junction")?.remove();
      guidance.insertAdjacentHTML("afterbegin", `<span class="junction" role="img" aria-label="${label}">${svg}</span>`);
    }
    guidance.hidden = false;
    guidance.classList.remove("ahead", "limit");
    guidance.classList.toggle("left", cue.left);
    guidance.classList.toggle("urgent", cue.kind === "closed" || cue.kind === "low");
    SeaRace.i18n.write(distance, cue.distance == null ? label : Math.ceil(cue.distance) + " м");
  }

  return { regions, waters, risks, known, landmark, card, sprintTitle, filter, chart, remaining, point, ahead, lines, background, decision, sign };
})();
