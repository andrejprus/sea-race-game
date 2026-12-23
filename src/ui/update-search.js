"use strict";

SeaRace.updateSearch = (() => {
  const fold = (s) => s.toLowerCase().replaceAll("ё", "е");
  const index = (node) => ({ node, text: node.textContent, key: fold(node.textContent) });

  // Search each entry alongside its heading. Keep the original text so repeated
  // searches can neither nest marks nor interpret the query as markup.
  function highlight({ node, text, key }, terms) {
    const spans = [];
    for (const word of terms) {
      let start = key.indexOf(word);
      while (start >= 0) {
        spans.push([start, start + word.length]);
        start = key.indexOf(word, start + word.length);
      }
    }
    if (!spans.length) {
      if (node.childElementCount) node.textContent = text;
      return;
    }
    spans.sort((a, b) => a[0] - b[0]);
    const content = document.createDocumentFragment();
    let last = 0;
    for (let i = 0; i < spans.length; i++) {
      const start = spans[i][0];
      let end = spans[i][1];
      while (i + 1 < spans.length && spans[i + 1][0] <= end) end = Math.max(end, spans[++i][1]);
      const mark = document.createElement("mark");
      mark.textContent = text.slice(start, end);
      content.append(text.slice(last, start), mark);
      last = end;
    }
    content.append(text.slice(last));
    node.replaceChildren(content);
  }

  return function mount(sheet, pager) {
    const body = sheet.querySelector(".sheet-main");
    const groups = [...body.querySelectorAll("article")].map((day) => ({
      day,
      date: index(day.querySelector("time")),
      topics: [...day.querySelectorAll("section")].map((section) => ({
        section,
        title: index(section.querySelector("h3")),
        items: [...section.querySelectorAll("li")].map(index),
      })),
    }));
    const total = groups.reduce((n, g) => n + g.topics.length, 0);
    const noun = { one: "тема", few: "темы", many: "тем" }[new Intl.PluralRules("ru").select(total)];
    const search = document.createElement("div");
    search.className = "update-search";
    search.setAttribute("role", "search");
    search.innerHTML = `<label>${SeaRace.icon("magnify", 19)}
      <input type="text" role="searchbox" maxlength="96" enterkeyhint="search" autocapitalize="off" autocomplete="off" spellcheck="false"
        placeholder="Найти запись" aria-label="Поиск по истории обновлений" />
    </label><button aria-label="Очистить поиск" hidden>${SeaRace.icon("close", 18)}</button>
    <output aria-live="polite"></output>`;
    const header = sheet.querySelector("header");
    header.insertBefore(search, header.querySelector(".sheet-next"));
    const input = search.querySelector("input");
    const clear = search.querySelector("button");
    const summary = search.querySelector("output");
    const empty = document.createElement("div");
    empty.className = "update-empty";
    empty.innerHTML = `<strong role="status">Ничего не найдено</strong><p>Попробуй другое слово или очисти поиск.</p><button>Показать всё</button>`;
    body.append(empty);

    function filter() {
      const terms = [...new Set(fold(input.value.normalize()).split(/\s+/).filter(Boolean))];
      let count = 0;
      for (const { day, date, topics } of groups) {
        const before = count;
        const words = terms.filter((t) => !date.key.includes(t) && !date.node.dateTime.includes(t));
        for (const { section, title, items } of topics) {
          const remaining = words.filter((t) => !title.key.includes(t));
          let visible = false;
          for (const item of items) {
            item.node.hidden = !remaining.every((t) => item.key.includes(t));
            if (!item.node.hidden) {
              visible = true;
              highlight(item, terms);
            }
          }
          section.hidden = !visible;
          if (visible) {
            highlight(title, terms);
            count++;
          }
        }
        day.hidden = before === count;
        if (!day.hidden) highlight(date, terms);
      }
      clear.hidden = !input.value;
      empty.hidden = count !== 0;
      summary.textContent = terms.length ? `${count} / ${total}` : `${total} ${noun}`;
      summary.setAttribute("aria-label", `Найдено тем ${count} из ${total}`);
      body.scrollTop = 0;
      pager.refresh();
    }
    function reset() {
      input.value = "";
      filter();
      input.focus({ preventScroll: true });
    }
    clear.onclick = reset;
    empty.querySelector("button").onclick = reset;
    input.addEventListener("input", (e) => {
      if (!e.isComposing) filter();
    });
    input.addEventListener("compositionend", filter);
    input.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "Escape" && input.value) {
        e.stopPropagation();
        e.preventDefault();
        reset();
      } else if (e.key === "Enter") {
        e.preventDefault();
        input.blur();
      }
    });
    filter();
  };
})();
