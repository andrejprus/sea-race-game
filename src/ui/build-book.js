"use strict";

SeaRace.BuildBook = (() => {
  const { builds, fleet, icon } = SeaRace;
  const { number, two } = SeaRace.ui;
  const cr = (value) => `<span class="credits">${number(value)} <span>CR</span></span>`;
  const power = (id, parts) => {
    const s = fleet.spec(id, parts);
    return `${number(s.power)} л. с. · ${SeaRace.i18n.decimal(s.top * 3.6, 1)} км/ч`;
  };

  return class BuildBook extends SeaRace.WorkshopSheet {
    constructor(garage, page) {
      super(garage.app, "build-book", garage.el.querySelector('[data-action="builds"]'));
      this.g = garage;
      this.page = page || (Object.keys(garage.trialParts).length ? "trial" : "saved");
    }
    get slots() {
      return builds.slots(this.g.p, this.g.id);
    }
    get quote() {
      return builds.quote(this.g.p, this.g.id, this.g.tuning);
    }
    get name() {
      return builds.identify(this.g.p, this.g.id, this.g.tuning);
    }

    draw(message = "") {
      const g = this.g;
      const d = this.el;
      // What the player sees, to compare with before acting on a slot.
      this.shown = this.slots.map((slot) => JSON.stringify(slot));
      const q = this.quote;
      const total = this.slots.filter(Boolean).length;
      const available = this.slots.findIndex((slot) => !slot);
      const tab = (page, text) =>
        `<button data-cmd="page" data-arg="${page}" aria-pressed="${page === this.page}">${text}</button>`;
      d.dataset.page = this.page;
      d.classList.toggle("editing", !!this.edit);
      const balance = g.vehicle.name + " · " + number(g.p.balance) + " CR";
      d.innerHTML =
        this.header("Сборки", balance) +
        (this.edit
          ? this.editor()
          : `<nav class="build-nav" aria-label="Просмотр сборки">
          ${tab("trial", "На модели") + tab("saved", "Сохранённые · " + total)}
        </nav>
        <div class="book-body">
          <section class="book-trial">
            <div class="book-heading">
              <h3${this.name ? ' translate="no" dir="auto"' : ""}>${this.name || (q.changes.length ? "На примерке" : q.model ? "С завода" : "Установлено")}</h3>
              ${available >= 0 && !this.name ? `<button data-cmd="store" data-arg="${available}">${icon("plus", 14)} Сохранить</button>` : ""}
            </div>
            <p class="build-spec">${power(g.id, g.tuning)}</p>
            ${this.pricing(q)}
            <div class="build-lines">${this.lines(q)}</div>
          </section>
          <section class="book-saved">
            <h3>Мои сборки <span><bdi dir="ltr">${total} / ${builds.count}</bdi></span></h3>
            <div class="plan-slots">${this.slots.map((slot, i) => this.slot(slot, i)).join("")}</div>
            <p>${this.name && available >= 0 ? "Для новой сборки измени детали в тюнинге." : "Примерка бесплатна. Детали устанавливаются по одной в тюнинге."}</p>
            ${g.undoTrial ? `<button class="book-undo" data-cmd="undo">${icon("replay", 16)} Вернуть прошлую примерку</button>` : ""}
          </section>
        </div>
        <div class="book-message" role="status">${message}${!g.p.persistent ? " Только на этот сеанс." : ""}</div>
        <footer class="book-footer">
          ${
            q.changes.length
              ? `<button data-cmd="compare">${icon("reverse", 18)}Сравнить вид</button>`
              : `<button data-cmd="back">${icon("back", 18)}К тюнингу</button>`
          }
          <button data-cmd="drive" class="book-primary">${icon("flag", 18)}Тест-драйв</button>
        </footer>`);
      if (this.edit) this.bindEditor();
      this.watch(".build-editor, .book-body, .book-trial, .build-lines, .book-saved");
    }

    pricing(q) {
      const parts = q.changes.length;
      return `<div class="build-quote">
        ${q.model ? `<div>Гидроцикл ${cr(q.model)}</div>` : ""}
        <div>${parts ? "Замены · " + parts : "Детали к покупке"} ${cr(q.parts)}</div>
        ${q.model ? `<div>Всего ${cr(q.total)}</div>` : ""}
        ${q.missing ? `<div class="short">Не хватает ${cr(q.missing)}</div>` : ""}
      </div>`;
    }

    lines(q) {
      const g = this.g;
      const items = q.changes.length
        ? q.changes
        : fleet.keys.map((key) => ({ key, level: g.installed[key] }));
      return items
        .map(({ key, level, previous, cost }) => {
          const { name } = fleet.catalog[key];
          const installed = previous === undefined;
          const partName = (n) => builds.partName(key, n);
          const before = !installed ? `<span>${partName(previous)} ${icon("right", 14)}</span>` : "";
          const amount = cost
            ? cr(cost)
            : `<span class="paid">${installed ? icon("right", 16) : "Куплено"}</span>`;
          return `<div class="build-line${installed ? " fitted" : ""}">
          <button class="book-jump" data-cmd="part" data-arg="${key}" aria-label="К деталям · ${name} · ${partName(level)}">
            <span class="line-desc">${name}<span>${before}<strong>${partName(level)}</strong></span></span>
            ${amount}
          </button>
          ${installed ? "" : `<button class="line-remove" data-cmd="revert" data-arg="${key}" aria-label="Снять примерку · ${name}">${icon("close", 16)}</button>`}
        </div>`;
        })
        .join("");
    }

    slot(slot, i) {
      const id = this.g.id;
      const badge = `<span class="slot-number">${two(i + 1)}</span>`;
      if (!slot && this.name) return `<div class="plan-empty vacant">${badge}Свободно</div>`;
      if (!slot)
        return `<button class="plan-empty" data-cmd="save" data-arg="${i}">
        ${badge}<span>Сохранить сборку</span>${icon("plus", 18)}
      </button>`;
      const q = builds.quote(this.g.p, id, slot.tuning);
      const active = builds.matches(slot.tuning, this.g.tuning);
      return `<div class="plan-slot ${active ? "on-model" : ""}">
        ${badge}
        <div><h4 translate="no" dir="auto">${slot.name}</h4>
        <span>${power(id, slot.tuning)}</span></div>
        <button data-cmd="edit" data-arg="${i}" translate="no" aria-label="${SeaRace.i18n.t("Изменить сборку")} ${slot.name}">${icon("edit", 17)}</button>
        <div class="slot-bottom">
          ${q.total ? cr(q.total) : "<span>Всё куплено</span>"}
          <button data-cmd="load" data-arg="${i}" ${active ? "disabled" : ""}>${active ? icon("check", 15) + "На модели" : "Примерить"}</button>
        </div>
      </div>`;
    }

    editor() {
      const { mode, index } = this.edit;
      const slot = this.slots[index];
      const deleting = mode === "delete";
      const replacing = mode === "replace";
      const name = slot?.name || SeaRace.i18n.t("Сборка") + " " + (index + 1);
      const title = deleting
        ? SeaRace.i18n.fill("Удалить «{name}»?", { name: `<bdi translate="no">${name}</bdi>` })
        : replacing
          ? "Заменить детали сборки?"
          : slot
            ? "Изменить сборку"
            : "Сохранить сборку";
      const label = deleting
        ? "Удалить"
        : replacing
          ? "Заменить"
          : slot
            ? "Переименовать"
            : "Сохранить";
      const empty = !slot || replacing;
      return `<div class="build-editor">
        <h3>${title}</h3>
        <p>${
          deleting
            ? "Установленные и купленные детали останутся в гараже."
            : replacing
              ? "Вместо сохранённых деталей запишется текущая примерка."
              : power(this.g.id, empty ? this.g.tuning : slot.tuning)
        }</p>
        ${!deleting ? `<label>Название<input type="text" value="${name}" maxlength="24" autocomplete="off" spellcheck="false"></label>` : ""}
        <div class="edit-actions">
          <button data-cmd="back">Отмена</button>
          <button class="${deleting ? "book-danger" : "book-primary"}" data-cmd="confirm">${label}</button>
        </div>
        ${
          mode === "edit"
            ? `<div class="edit-more">
          ${!this.name ? '<button data-cmd="replace">Заменить текущей примеркой</button>' : ""}
          <button data-cmd="delete">Удалить сборку</button>
        </div>`
            : ""
        }
      </div>`;
    }
    bindEditor() {
      const edit = this.el.querySelector("input");
      const confirm = this.el.querySelector("[data-cmd=confirm]");
      if (!edit) return;
      const current = this.slots[this.edit.index]?.name;
      const update = () => {
        const label = builds.title(edit.value);
        confirm.disabled = !label || (this.edit.mode === "edit" && label === current);
      };
      edit.oninput = update;
      edit.onkeydown = (e) => {
        if (e.key === "Enter" && !e.isComposing) {
          e.preventDefault();
          confirm.click();
        }
      };
      update();
    }
    enter(mode, index, from = mode) {
      if (!this.edit) this.editFrom = from;
      this.edit = { mode, index };
      this.draw();
      if (mode === "delete") this.focus(".edit-actions [data-cmd=back]");
      else {
        this.focus("input");
        this.el.querySelector("input").select();
      }
    }
    finishEdit(message = "") {
      const { index } = this.edit;
      this.edit = null;
      // Cancelling the mobile shortcut returns to the same tab.
      const cancelledTrial =
        !message && this.page === "trial" && !this.slots[index] && this.editFrom === "store";
      if (!cancelledTrial) this.page = "saved";
      this.draw(message);
      if (cancelledTrial) return this.focus("[data-cmd=store]");
      const command = this.slots[index] ? "edit" : "save";
      this.focus(`[data-cmd=${command}][data-arg="${index}"]`);
      this.el.querySelector(":focus")?.scrollIntoView({ block: "nearest" });
    }
    accept() {
      if (this.el.querySelector("input:focus")) this.el.querySelector("[data-cmd=confirm]").click();
      else super.accept();
    }
    back() {
      if (this.edit) this.finishEdit();
      else super.back();
    }
    // Another tab may have saved or deleted this build since it was drawn.
    stale(index) {
      this.g.p.sync();
      return JSON.stringify(this.slots[index]) !== this.shown[index];
    }
    act(command, arg) {
      const g = this.g;
      const index = Number(arg);
      const slot = ["store", "save", "edit", "load"].includes(command)
        ? index
        : ["delete", "replace", "confirm"].includes(command) ? this.edit.index : null;
      if (slot !== null && this.stale(slot)) {
        this.edit = null;
        this.page = "saved";
        this.draw("Сборку изменили в другой вкладке. Список обновлён.");
        return this.focus();
      }
      switch (command) {
        case "back":
          return this.back();
        case "page":
          this.page = arg;
          this.el.dataset.page = arg;
          this.el.querySelector(".book-body").scrollTop = 0;
          this.el.querySelector(".book-message").textContent = g.p.persistent
            ? ""
            : "Только на этот сеанс.";
          this.refresh();
          for (const tab of this.el.querySelectorAll(".build-nav button"))
            tab.setAttribute("aria-pressed", tab.dataset.arg === arg);
          return;
        case "store":
          return this.enter("save", index, "store");
        case "save":
        case "edit":
          return this.enter(command, index);
        case "delete":
        case "replace":
          return this.enter(command, this.edit.index);
        case "confirm": {
          const { mode, index: i } = this.edit;
          const name = this.el.querySelector("input")?.value;
          const ok =
            mode === "delete"
              ? builds.remove(g.p, g.id, i)
              : builds.save(g.p, g.id, i, name, mode === "edit" ? this.slots[i].tuning : g.tuning);
          if (ok) {
            g.render(true);
            this.anchor = g.el.querySelector('[data-action="builds"]');
            this.anchor.setAttribute("aria-expanded", "true");
            this.finishEdit(mode === "delete" ? "Сборка удалена." : "Сборка сохранена.");
          }
          return;
        }
        case "revert": {
          const undo = this.el.querySelector(`[data-cmd=revert][data-arg="${arg}"]`);
          const row = [...this.el.querySelectorAll("[data-cmd=revert]")].indexOf(undo);
          const offsets = this.regions.map((el) => el.scrollTop);
          delete g.trialParts[arg];
          g.undoTrial = null;
          g.refreshTrial();
          this.anchor = g.el.querySelector('[data-action="builds"]');
          this.anchor.setAttribute("aria-expanded", "true");
          this.draw();
          this.regions.forEach((el, i) => (el.scrollTop = offsets[i]));
          const entries = this.el.querySelectorAll("[data-cmd=part]");
          const next = entries[Math.min(row, entries.length - 1)];
          if (next) {
            next.focus({ preventScroll: true });
            next.scrollIntoView({ block: "nearest" });
          }
          this.refresh();
          return;
        }
        case "undo":
        case "load": {
          const undo = g.undoTrial;
          const next = command === "load" ? this.slots[index].tuning : undo;
          if (!next) return;
          this.close();
          g.undoTrial = command === "load" ? { ...g.tuning } : null;
          g.trialParts = builds.difference(next, g.installed);
          const changed = Object.keys(g.trialParts);
          if (!changed.includes(g.slot) && changed.length) g.slot = changed[0];
          g.target();
          g.refreshTrial(false);
          g.el.querySelector("[data-action=builds]").focus({ preventScroll: true });
          return;
        }
        case "part":
          this.close();
          g.handle("part", arg);
          g.el.querySelector(".parts-grid .picked")?.focus({ preventScroll: true });
          return;
        case "drive":
          this.close();
          return g.app.testDrive();
        case "compare":
          this.close();
          return g.startComparison();
      }
    }
  };
})();
