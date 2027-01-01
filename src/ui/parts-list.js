"use strict";

// The category strip, parts viewport and comparison are independent. Only
// the cards scroll. Measure after each garage redraw as prices, labels and
// the available space can all change when a part is previewed.
SeaRace.PartsList = class PartsList {
  static markup(title, groups, items, trials) {
    const { icon } = SeaRace;
    const move = (action, dir, label, content) =>
      `<button type="button" data-action="${action}" data-value="${dir}" aria-label="${label}" aria-controls="${action === "partsPage" ? "parts-list" : "part-groups"}">${content}</button>`;
    const reset = trials
      ? `<button class="clear-parts" data-action="resetParts" aria-label="Снять примерку · ${trials}">${icon("replay", 16)}<span>Сброс</span> ${trials}</button>`
      : "";
    return `<div class="part-header">
      <div class="group-strip">
        ${move("groupsPage", -1, "Предыдущие категории", icon("left", 18))}
        <div class="chips part-groups" id="part-groups" role="group" aria-label="Категории деталей">${groups}</div>
        ${move("groupsPage", 1, "Следующие категории", icon("right", 18))}
      </div>
      <div class="label-line"><h3>${title}</h3>${reset}
        <button class="build-open" data-action="builds" aria-haspopup="dialog" aria-expanded="false" aria-label="Сборки">${icon("stacks", 17)}<span>Сборки</span></button>
      </div>
    </div>
    <div class="parts-shelf">
      <div class="parts-list" id="parts-list" role="group" aria-label="${title}">
        <div class="parts-grid">${items}</div>
      </div>
      <div class="parts-pager" role="group" aria-label="Прокрутка деталей" hidden>
        ${move("partsPage", -1, "Предыдущие детали", icon("up", 16) + "Выше")}
        <span role="status" aria-atomic="true"></span>
        ${move("partsPage", 1, "Следующие детали", "Ещё" + icon("down", 16))}
      </div>
    </div>`;
  }

  constructor(bench, previous, reduced) {
    this.behavior = reduced ? "instant" : "smooth";
    this.shelf = bench.querySelector(".parts-shelf");
    this.grid = bench.querySelector(".parts-grid");
    this.list = bench.querySelector(".parts-list");
    this.pager = bench.querySelector(".parts-pager");
    this.range = this.pager.querySelector("[role=status]");
    this.groups = bench.querySelector(".part-groups");
    this.groupButtons = bench.querySelectorAll("[data-action=groupsPage]");
    this.pageButtons = this.pager.querySelectorAll("button");
    this.selected = [...this.grid.children].findIndex((el) => el.classList.contains("picked"));
    this.fit(previous);
    this.list.addEventListener("scroll", () => this.update(), { passive: true });
    this.groups.addEventListener("scroll", () => this.updateGroups(), { passive: true });
    this.shelf.addEventListener("keydown", (e) => this.key(e));
    const refresh = () => {
      if (this.shelf.isConnected) this.fit(this.position);
    };
    this.observer = new ResizeObserver(refresh);
    this.observer.observe(this.shelf);
    if (document.fonts.status !== "loaded") document.fonts.ready.then(refresh);
  }

  disconnect() {
    this.observer.disconnect();
  }

  get position() {
    if (!this.step) return;
    const first = Math.round(this.list.scrollTop / this.step) * this.columns;
    const end = Math.min(first + this.rows * this.columns, this.grid.childElementCount);
    return { first, end, selected: this.selected, left: this.groups.scrollLeft };
  }

  fit(previous) {
    const { shelf, list, grid, groups, pager } = this;
    // Let each category column fit its longest translated label. Leave
    // the fourth column out when it would push a button past the edge.
    groups.classList.add("four-across");
    if (groups.scrollWidth > groups.clientWidth) groups.classList.remove("four-across");
    const available = shelf.clientHeight;
    if (!available || !grid.childElementCount) return;
    grid.style.gridAutoRows = "";
    const style = getComputedStyle(grid);
    this.columns = style.gridTemplateColumns.split(" ").length;
    const count = Math.ceil(grid.childElementCount / this.columns);
    const gap = parseFloat(style.rowGap);
    // Intrinsic 1fr rows share the height of the tallest card, even when
    // the longest name or the full price is below the visible range.
    const natural = Math.ceil(parseFloat(style.gridTemplateRows));
    pager.hidden = count * (natural + gap) <= available + gap;
    const room = available - pager.offsetHeight;
    this.rows = Math.max(1, Math.min(count, Math.floor((room + gap) / (natural + gap))));
    this.step = Math.max(
      natural + gap,
      Math.min(natural + gap + 20, Math.floor((room + gap) / this.rows)),
    );
    grid.style.gridAutoRows = this.step - gap + "px";
    list.style.height = this.rows * this.step - gap + "px";
    let first = Math.floor((previous?.first || 0) / this.columns);
    if (
      !previous ||
      previous.selected !== this.selected ||
      (previous.first <= this.selected && this.selected < previous.end)
    ) {
      const row = Math.floor(this.selected / this.columns);
      first = Math.max(row - this.rows + 1, Math.min(row, first));
    }
    list.scrollTop = Math.max(0, first) * this.step;
    groups.scrollLeft = previous?.left || 0;
    const active = groups.querySelector(".picked").getBoundingClientRect();
    const box = groups.getBoundingClientRect();
    if (active.left < box.left || active.right > box.right)
      groups.scrollLeft += (active.left + active.right - box.left - box.right) / 2;
    this.updateGroups();
    this.update();
  }

  updateGroups() {
    const g = this.groups;
    this.groupButtons[0].disabled = g.scrollLeft <= 1;
    this.groupButtons[1].disabled = g.scrollWidth - g.clientWidth - g.scrollLeft <= 1;
  }

  update() {
    if (!this.step || this.pager.hidden) return;
    const { first, end } = this.position;
    const total = this.grid.childElementCount;
    const text = SeaRace.i18n.t(`${first + 1}–${end} из ${total}`);
    if (this.range.textContent !== text) this.range.textContent = text;
    const [up, down] = this.pageButtons;
    const focused = document.activeElement;
    up.disabled = first === 0;
    down.disabled = end === total;
    if (focused === up && up.disabled) down.focus({ preventScroll: true });
    if (focused === down && down.disabled) up.focus({ preventScroll: true });
  }

  page(direction) {
    const row = Math.round(this.list.scrollTop / this.step) + direction * this.rows;
    this.list.scrollTo({ top: row * this.step, behavior: this.behavior });
  }

  pageGroups(direction) {
    this.groups.scrollBy({ left: direction * (this.groups.clientWidth - 44), behavior: this.behavior });
  }

  key(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const cards = this.grid.children;
    const index = [...cards].indexOf(e.target);
    const size = this.rows * this.columns;
    const targets = { Home: 0, End: cards.length - 1, PageUp: index - size, PageDown: index + size };
    if (index < 0 || !Object.hasOwn(targets, e.key)) return;
    e.preventDefault();
    cards[Math.min(cards.length - 1, Math.max(0, targets[e.key]))].focus();
  }
};
