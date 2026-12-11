function connectDrawer(panel, toggle, desktop) {
  const close = document.createElement("button");
  close.type = "button";
  close.className = "meldh-close-menu";
  close.textContent = "Close menu";
  panel.querySelector(".md-nav__title").after(close);
  close.addEventListener("click", () => toggle.click());

  const toc = panel.querySelector("#__toc");
  const contents = panel.querySelector(".md-nav--secondary");
  const open = panel.querySelector('.md-nav__link[for="__toc"]');
  const back = contents?.querySelector('.md-nav__title[for="__toc"]');
  let current = panel;

  if (toc && contents && open && back) {
    contents.id = "__drawer-contents";
    open.setAttribute("aria-controls", contents.id);
    open.setAttribute("aria-label", `${open.textContent.trim()} table of contents`);
    back.setAttribute("aria-label", "Back to main menu from table of contents");
    for (const label of [open, back]) {
      label.setAttribute("role", "button");
      label.tabIndex = 0;
      label.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) label.click();
      });
    }

    // The nested list shares its ancestors with the menu it covers.
    const covered = [];
    for (let node = contents; node !== panel; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling !== toc) covered.push(sibling);
      }
    }
    function syncContents() {
      if (!toggle.checked || desktop.matches) toc.checked = false;
      contents.inert = !toc.checked;
      for (const item of covered) item.inert = toc.checked;
      open.setAttribute("aria-expanded", String(toc.checked));
      current = toc.checked ? contents : panel;
    }
    toc.addEventListener("change", () => {
      syncContents();
      (toc.checked ? back : open).focus({ preventScroll: true });
    });
    toggle.addEventListener("change", syncContents);
    desktop.addEventListener("change", syncContents);
    window.addEventListener("pageshow", syncContents);
    syncContents();
  }

  document.addEventListener("keydown", event => {
    if (desktop.matches || !toggle.checked || event.defaultPrevented) return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (!event.repeat) (current === panel ? toggle : back).click();
    } else if (event.key === "Tab") {
      const links = [...current.querySelectorAll('a[href], button, [role="button"]')]
        .filter(el => !el.closest("[inert]") && el.getClientRects().length);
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

// Material uses checkboxes for its responsive navigation and search panels.
function connectPanel(id, panel, breakpoint) {
  const toggle = document.getElementById(id);
  const trigger = document.querySelector(`.md-header label[for="${id}"]`);
  if (!panel || !toggle || !trigger) return;

  const desktop = window.matchMedia(breakpoint);
  panel.id = id + "-panel";
  trigger.setAttribute("aria-controls", panel.id);
  const results = panel.querySelector(".md-search__output");
  // Hide the covered page from keyboard and screen-reader navigation.
  // Keep Material's backdrop available for taps outside the drawer.
  const covered = new Set();
  function isolate(open) {
    if (open) {
      for (let node = panel; node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (sibling === node || sibling.inert ||
              sibling.matches(".md-overlay, .md-toggle, script, style, template")) continue;
          sibling.inert = true;
          covered.add(sibling);
        }
      }
      panel.setAttribute("aria-modal", "true");
    } else {
      for (const sibling of covered) sibling.inert = false;
      covered.clear();
      panel.removeAttribute("aria-modal");
    }
  }
  function update() {
    if (id === "__drawer") {
      if (desktop.matches) {
        panel.removeAttribute("role");
        panel.removeAttribute("aria-label");
      } else {
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Menu");
      }
    }
    isolate(!desktop.matches && toggle.checked);
    panel.inert = !desktop.matches && !toggle.checked;
    if (results) results.inert = !toggle.checked;
    trigger.setAttribute("aria-expanded", String(toggle.checked));
  }

  trigger.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) trigger.click();
    }
  });

  let destination;
  if (id === "__drawer") {
    connectDrawer(panel, toggle, desktop);
    // A section choice continues at its heading. Cancellation returns to Menu.
    panel.addEventListener("click", event => {
      const link = event.target.closest("a[href^='#']");
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      destination = document.getElementById(link.hash.slice(1));
    }, true);
  }

  toggle.addEventListener("change", () => {
    update();
    if (desktop.matches) return;
    if (!toggle.checked) {
      if (destination) destination.tabIndex = -1;
      (destination || trigger).focus({ preventScroll: true });
      destination = null;
    } else if (id === "__drawer") {
      panel.querySelector(".meldh-close-menu").focus({ preventScroll: true });
    } else {
      panel.querySelector("input[type=text]").focus({ preventScroll: true });
    }
  });
  desktop.addEventListener("change", () => {
    if (desktop.matches && toggle.checked) {
      // A focused input cannot reopen the results on the next focus event.
      if (panel.contains(document.activeElement)) document.activeElement.blur();
      toggle.click();
    }
    destination = null;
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
  const clear = search.querySelector("button[type=reset]");
  const close = search.querySelector("label.md-search__icon");
  const mobile = matchMedia("(max-width: 59.984375em)");
  const toggle = document.getElementById("__search");
  function syncControls() {
    clear.hidden = !toggle.checked || !input.value;
    clear.tabIndex = input.value ? 0 : -1;
    if (mobile.matches) {
      close.setAttribute("role", "button");
      close.setAttribute("aria-label", "Close search");
      close.tabIndex = 0;
    } else {
      close.removeAttribute("role");
      close.removeAttribute("aria-label");
      close.removeAttribute("tabindex");
    }
  }
  mobile.addEventListener("change", syncControls);
  toggle.addEventListener("change", syncControls);
  input.addEventListener("input", syncControls);
  window.addEventListener("pageshow", syncControls);
  syncControls();

  // A native form reset skips the input event that updates the search worker.
  input.form.addEventListener("submit", event => event.preventDefault());
  input.form.addEventListener("reset", event => {
    event.preventDefault();
    input.value = "";
    list.replaceChildren();
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  });

  search.addEventListener("keydown", event => {
    if (!toggle.checked) return;
    const key = event.key;
    // Do not let the theme move focus to the input before Shift+Tab.
    if (key === "Shift" || (event.target.matches("summary") && key === " ")) {
      event.stopPropagation();
      return;
    }
    // Material otherwise opens the previous top hit while results update.
    if (event.target === input && key === "Enter" && !input.value.trim()) {
      event.preventDefault();
      event.stopPropagation();
    } else if (event.target === close && (key === "Enter" || key === " ")) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) toggle.click();
    } else if (event.target === clear && (key === "Enter" || key === " ")) {
      event.stopPropagation();
    } else if (key === "Tab" && (input.value || event.shiftKey)) {
      // Keep the normal exit at either end of the search controls.
      // The theme assigns -1 to hits for arrow navigation. Include visible
      // hits here too, skipping links inside collapsed result groups.
      const items = [input, ...(mobile.matches ? [close] : []), clear,
        ...list.querySelectorAll("a[href], summary")].filter(el =>
          el.getClientRects().length && !el.matches("details:not([open]) a"));
      const index = items.indexOf(event.target);
      const next = items[index + (event.shiftKey ? -1 : 1)];
      if (index >= 0 && next) {
        event.preventDefault();
        event.stopPropagation();
        next.focus();
      }
    }
  });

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
