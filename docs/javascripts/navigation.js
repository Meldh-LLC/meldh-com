// Material uses checkboxes for its responsive navigation and search panels.
function connectPanel(id, panel, breakpoint) {
  const toggle = document.getElementById(id);
  const trigger = document.querySelector(`.md-header label[for="${id}"]`);
  if (!panel || !toggle || !trigger) return;

  const desktop = window.matchMedia(breakpoint);
  panel.id = id + "-panel";
  trigger.setAttribute("aria-controls", panel.id);
  const results = panel.querySelector(".md-search__output");
  function update() {
    panel.inert = !desktop.matches && !toggle.checked;
    if (results) results.inert = !toggle.checked;
    trigger.setAttribute("aria-expanded", String(toggle.checked));
  }

  trigger.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) trigger.click();
    } else if (event.key === " ") {
      event.preventDefault();
    }
  });
  trigger.addEventListener("keyup", event => {
    if (event.key === " ") {
      event.preventDefault();
      trigger.click();
    }
  });

  if (id === "__drawer") {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "meldh-close-menu";
    close.textContent = "Close menu";
    panel.querySelector(".md-nav__title").after(close);
    close.addEventListener("click", () => toggle.click());
    document.addEventListener("keydown", event => {
      if (desktop.matches || !toggle.checked) return;
      if (event.key === "Escape") {
        event.preventDefault();
        toggle.click();
      }
      if (event.key === "Tab") {
        const links = [...panel.querySelectorAll("a[href], button")].filter(el => el.getClientRects().length);
        const first = links[0], last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  toggle.addEventListener("change", () => {
    update();
    if (desktop.matches) return;
    if (!toggle.checked) {
      trigger.focus({ preventScroll: true });
    } else if (id === "__drawer") {
      panel.querySelector(".meldh-close-menu").focus({ preventScroll: true });
    } else {
      panel.querySelector("input[type=text]").focus({ preventScroll: true });
    }
  });
  desktop.addEventListener("change", () => {
    if (desktop.matches && toggle.checked) toggle.click();
    update();
  });
  window.addEventListener("pageshow", update);
  update();
}

connectPanel("__drawer", document.querySelector(".md-sidebar--primary"), "(min-width: 76.25em)");
connectPanel("__search", document.querySelector(".md-search"), "(min-width: 60em)");

// Keep one native button focused while the theme updates its saved palette.
function connectPalette(palette) {
  if (!palette) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "md-header__button md-icon";
  button.hidden = true;
  palette.after(button);

  function syncPaletteButton() {
    const action = palette.querySelector("label:not([hidden])");
    if (!action) return;
    button.title = action.title;
    button.setAttribute("aria-label", action.title);
    button.replaceChildren(action.querySelector("svg").cloneNode(true));
    if (!palette.hidden) palette.hidden = true;
    button.hidden = false;
  }

  button.addEventListener("click", () => palette.querySelector("label:not([hidden])")?.click());
  new MutationObserver(syncPaletteButton).observe(palette, {
    subtree: true, attributes: true, attributeFilter: ["hidden"]
  });
  syncPaletteButton();
}

connectPalette(document.querySelector('form[data-md-component="palette"]'));

// Material takes the nearest id for its Copy button. Give each block its
// own id before the shared skip destination is assigned to the article.
document.querySelectorAll("main pre > code").forEach((code, index) => {
  const block = code.parentElement;
  if (!block.id) block.id = `meldh-code-${index}`;

  const hint = document.createElement("span");
  hint.id = `meldh-code-hint-${index}`;
  hint.className = "meldh-code-hint";
  hint.textContent = "Scroll horizontally to see the full example.";
  hint.hidden = true;
  block.after(hint);
  new ResizeObserver(() => {
    hint.hidden = code.scrollWidth <= code.clientWidth;
    if (hint.hidden) code.removeAttribute("aria-describedby");
    else code.setAttribute("aria-describedby", hint.id);
  }).observe(code);
});

document.querySelectorAll("main a.headerlink").forEach(link => {
  const heading = link.parentElement;
  const title = heading.textContent.trim().slice(0, -link.textContent.length).trim();
  heading.setAttribute("aria-label", title);
  link.setAttribute("aria-label", `Permanent link to ${title}`);
});

// Skipping the header is a focus change. Keep it out of the theme's
// fragment-navigation routine, which also closes an open drawer.
const skip = document.querySelector(".md-skip");
if (!document.getElementById("main-content")) {
  const article = document.querySelector("main article.md-content__inner");
  if (article) {
    article.id = "main-content";
    article.tabIndex = -1;
  }
}
if (skip) skip.hash = "main-content";
skip?.addEventListener("click", event => {
  const content = document.getElementById("main-content");
  if (content) {
    event.preventDefault();
    content.focus({ preventScroll: true });
    content.scrollIntoView({ block: "start" });
  }
});

// Material restores the old scroll position after Tab has moved focus out
// of mobile search. Wait for that restoration before revealing the target.
new MutationObserver(() => {
  if (document.body.hasAttribute("data-md-scrolllock")) return;
  requestAnimationFrame(() => {
    const target = document.activeElement;
    if (!target?.closest("main, footer")) return;
    const top = document.querySelector(".md-header").getBoundingClientRect().bottom + 8;
    const box = target.getBoundingClientRect();
    if (box.top < top || box.bottom > window.innerHeight) {
      window.scrollBy({ top: box.top - top, behavior: "instant" });
    }
  });
}).observe(document.body, { attributes: true, attributeFilter: ["data-md-scrolllock"] });

const search = document.querySelector(".md-search");
if (search) {
  search.setAttribute("aria-label", "Search Meldh");
  const count = search.querySelector(".md-search-result__meta");
  count.setAttribute("role", "status");
  count.setAttribute("aria-live", "polite");
  count.setAttribute("aria-atomic", "true");

  // A long query scrolls inside the input, but its completion stays fixed.
  const input = search.querySelector(".md-search__input");
  const suggestion = search.querySelector(".md-search__suggest");
  if (suggestion) {
    function alignSuggestion() {
      const matches = input.value && suggestion.textContent.startsWith(input.value);
      suggestion.style.visibility = matches && input.scrollWidth <= input.clientWidth ? "" : "hidden";
    }
    input.addEventListener("input", alignSuggestion);
    new MutationObserver(alignSuggestion).observe(suggestion, { childList: true });
    new ResizeObserver(alignSuggestion).observe(input);
  }

  // The theme replaces the results on each query, including collapsed hits.
  const list = search.querySelector(".md-search-result__list");
  function labelResults() {
    for (const link of list.querySelectorAll(".md-search-result__link")) {
      const heading = link.querySelector("h1, h2");
      if (heading) link.setAttribute("aria-label", heading.textContent.trim());
    }
  }
  new MutationObserver(labelResults).observe(list, { childList: true });
  labelResults();
}

// The theme listens to keyup for queries. Include paste, autofill and dictation.
document.querySelector(".md-search__input")?.addEventListener("input", event => {
  event.target.dispatchEvent(new Event("keyup"));
});

// An upward fragment jump can trigger Material's floating button over the
// heading. Leave it clear until the reader scrolls away from the target.
const targetVisibility = new IntersectionObserver(entries => {
  const target = entries.find(entry => entry.target === document.querySelector("main :target"));
  if (target) document.body.classList.toggle("meldh-at-heading", target.isIntersecting);
});
function watchDestination() {
  targetVisibility.disconnect();
  document.body.classList.remove("meldh-at-heading");
  const target = document.querySelector("main :is(h1, h2, h3, h4):target");
  if (target) targetVisibility.observe(target);
}
watchDestination();
window.addEventListener("hashchange", watchDestination);

// Material highlights substrings. Keep whole words and numbers, so a search
// for a count such as 48 doesn't also mark part of a larger count.
const article = document.querySelector("main");
if (article && new URLSearchParams(location.search).has("h")) {
  const highlights = new MutationObserver(checkHighlights);
  function checkHighlights() {
    const marks = article.querySelectorAll("mark[data-md-highlight]");
    if (!marks.length) return;
    highlights.disconnect();
    for (const mark of marks) {
      // Read across neighboring marks as well as plain text. A dot flanked
      // by digits belongs to a decimal or version, not a sentence boundary.
      const before = document.createRange();
      before.selectNodeContents(mark.parentNode);
      before.setEndBefore(mark);
      const left = before.toString();
      const value = mark.textContent;
      const right = mark.parentNode.textContent.slice(left.length + value.length);
      if (/[\p{L}\d]$/u.test(left) || /^[\p{L}\d]/u.test(right) ||
          (/\d\.$/.test(left) && /^\d/.test(value)) ||
          (/\d$/.test(value) && /^\.\d/.test(right)))
        mark.replaceWith(mark.textContent);
    }
  }
  highlights.observe(article, { childList: true, subtree: true });
  checkHighlights();
}
