// Material's search worker protocol. Rank sections before grouping by page.
// This site has a small English index, so we can compare whole passages directly.
const skip = new Set("a all an and are as ask at be by can do does for from how i in is it my of on or the this to what when where which who why will with you your".split(" "));
const forms = new Map([
  ["deletion", "delete"], ["deleted", "delete"], ["deleting", "delete"],
  ["keeps", "keep"], ["kept", "keep"], ["finetuning", "finetune"], ["finetuned", "finetune"]
]);

function words(text) {
  const matches = text.matchAll(/fine[- ]?tun(?:ed?|ing)\b|[\p{L}\d]+(?:\.\d+)*/giu);
  return Array.from(matches, match => {
    const raw = match[0].toLowerCase();
    const word = raw.replace(/[- ]/g, "");
    const key = forms.get(word) || word.replace(/([^siu])s$/, "$1");
    return { raw, key, start: match.index, end: match.index + raw.length };
  });
}

function field(html) {
  const text = html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  return { text, tokens: words(text) };
}

function section(doc) {
  const title = field(doc.title);
  const paragraphs = doc.text.split(/<\/(?:p|pre|li)>/).map(field).filter(p => p.text);
  return { location: doc.location, page: doc.location.split("#")[0], title, paragraphs };
}

function queryFor(input) {
  // Translate common navigation terms into the labels used on the site.
  const literal = input.trim().toLowerCase().replace(/^["“]|["”]$/g, "")
    .replace(/\b(?:terms of service|user agreement)\b/g, "terms of use")
    .replace(/\bget in touch\b/g, "contact")
    .replace(/\b(?:customer support|support email|contact support)\b/g, "support@meldh.com")
    .replace(/\b(?:equal|same) scores?\b/g, "unchanged score");
  const tokens = words(literal);
  const significant = tokens.filter(t => !skip.has(t.raw));
  const keys = new Set((significant.length ? significant : tokens).map(t => t.key));
  const last = tokens.at(-1)?.raw;
  const prefix = last && keys.has(tokens.at(-1).key) && /^[a-z]{2,}$/.test(last) ? last : null;
  return { literal, tokens, keys, prefix };
}

function compare(a, b) {
  for (let i = 0; i < a.rank.length; i++) {
    if (a.rank[i] !== b.rank[i]) return b.rank[i] - a.rank[i];
  }
  return 0;
}

// Prefer the actual spelling, including commands and markup, to a normalized
// phrase. Treat "38 of 48", "38/48" and "38 48" as the same sequence.
const frequency = new Map();
function specificity(keys) {
  let weight = 0;
  for (const key of keys) weight += Math.log(sections.length / frequency.get(key));
  return weight;
}

function match(field, query) {
  const hits = [];
  const keys = new Set();
  let phrase = 0, anchor = 0;
  const numeric = query.tokens.length === 2 && query.tokens.every(t => /^\d+$/.test(t.raw));
  const lower = field.text.toLowerCase();
  field.tokens.forEach((token, i) => {
    const exact = query.keys.has(token.key);
    if (exact || (query.prefix && token.raw.startsWith(query.prefix))) {
      hits.push(token);
      if (exact) keys.add(token.key);
    }
    if (token.key !== query.tokens[0].key) return;
    let j = i;
    for (const term of query.tokens) {
      if (numeric && field.tokens[j]?.raw === "of") j++;
      if (field.tokens[j++]?.key !== term.key) return;
    }
    const end = field.tokens[j - 1].end;
    const from = token.start - query.tokens[0].start;
    const literal = from >= 0 && lower.startsWith(query.literal, from) &&
      from + query.literal.length >= end;
    const strength = literal ? 2 : 1;
    if (strength > phrase) {
      phrase = strength;
      anchor = token.start;
    }
  });
  if (!phrase && hits.length) anchor = hits[0].start;
  return { field, hits, keys, anchor, rank: [phrase, keys.size, specificity(keys), hits.length] };
}

function evaluate(section, query) {
  const title = match(section.title, query);
  const body = section.paragraphs.map(p => match(p, query)).sort(compare);
  const best = body[0];
  const hits = [title, ...body].flatMap(p => p.hits);
  if (!hits.length) return;
  const covered = new Set(hits.map(t => t.key).filter(k => query.keys.has(k)));
  const heading = title.rank[0] && title.field.tokens.length === query.tokens.length;
  const phrase = Math.max(title.rank[0], best?.rank[0] || 0);
  const entireTitle = title.field.tokens.every(t => covered.has(t.key));
  // A privacy request belongs with the contact address. Leave matches for
  // technical phrases such as "request information" ahead of this tie-break.
  const privacyRequest = query.keys.has("privacy") && query.keys.has("request");
  const contact = (privacyRequest || query.keys.has("contact") || query.keys.has("support")) &&
    section.title.tokens.some(t => t.key === "contact");
  const tier = heading ? 4 : phrase ? 3 : covered.size === query.keys.size ? 2 : 1;
  return {
    section, title, best, hits,
    rank: [tier, phrase, covered.size, +contact, specificity(covered),
      +entireTitle, title.keys.size, best?.keys.size || 0, hits.length]
  };
}

function escapeText(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight({ field, hits, anchor }, limit = Infinity) {
  const { text } = field;
  let start = Math.max(0, Math.min(anchor - 55, text.length - limit));
  if (start > 0) start = text.lastIndexOf(" ", start) + 1;
  let end = Math.min(text.length, start + limit);
  if (end < text.length && text.lastIndexOf(" ", end) > anchor)
    end = text.lastIndexOf(" ", end);
  let html = start ? "…" : "";
  let pos = start;
  for (const token of hits) {
    if (token.start < pos || token.end > end) continue;
    html += escapeText(text.slice(pos, token.start)) + "<mark>" +
      escapeText(text.slice(token.start, token.end)) + "</mark>";
    pos = token.end;
  }
  return html + escapeText(text.slice(pos, end)) + (end < text.length ? "…" : "");
}

let sections, parents, setup, advanced, pending;
const requests = [];

function search(input) {
  const query = queryFor(input);
  const groups = new Map();
  if (query.keys.size) {
    for (const section of sections) {
      const result = evaluate(section, query);
      if (!result) continue;
      if (!groups.has(section.page)) groups.set(section.page, []);
      groups.get(section.page).push(result);
    }
  }
  // When two pages contain the phrase, prefer the one discussing it in
  // multiple sections. Keep one passage open and the others expandable.
  const pages = Array.from(groups.values(), results => {
    results.sort(compare);
    const repeated = results.filter(r => r.rank[0] >= 3).length;
    const rank = results[0].rank.slice();
    rank.splice(-1, 0, repeated);
    return { rank, results };
  }).sort(compare);
  // Enter compares scores across all rendered links, including collapsed ones.
  let score = sections.length;
  const items = pages.map(({ results }) => {
    const group = results.map(({ section, title, best, hits }) => {
      const terms = {};
      for (const t of hits) {
        if (!skip.has(t.raw) && t.raw !== "one" && (t.raw.length > 1 || /^\d$/.test(t.raw))) terms[t.raw] = true;
      }
      const excerpt = best?.hits.length ? best : section.paragraphs[0] &&
        { field: section.paragraphs[0], hits: [], anchor: 0 };
      return {
        location: section.location, title: highlight(title), terms,
        text: excerpt ? "<p>" + highlight(excerpt, 175) + "</p>" : "",
        score: score--
      };
    });
    const page = results[0].section.page;
    if (!group.some(item => item.location === page)) {
      group.push({ location: page, title: escapeText(parents.get(page).title.text),
        text: "", score: 0, terms: group[0].terms });
    }
    return group;
  });
  const last = input.match(/[a-z]+$/i)?.[0];
  const completion = last && query.prefix && pages[0]?.results[0].title.hits.find(
    t => t.raw.startsWith(last.toLowerCase()) && t.raw.length > last.length
  );
  return { items, suggest: completion ? [last + completion.raw.slice(last.length)] : [] };
}

// Keep Material's query operators available without treating a CLI flag,
// a fraction, or a colon followed by a space as query syntax.
self.onmessage = ({ data: message }) => {
  pending = message;
  if (message.type === 0) {
    setup = message;
    sections = message.data.docs.map(section);
    // Break partial-match ties in favor of the more distinctive words.
    frequency.clear();
    for (const s of sections) {
      const keys = new Set([s.title, ...s.paragraphs].flatMap(f => f.tokens.map(t => t.key)));
      for (const key of keys) frequency.set(key, (frequency.get(key) || 0) + 1);
    }
    parents = new Map(sections.filter(s => s.page === s.location).map(s => [s.page, s]));
    postMessage({ type: 1 });
  } else if (message.type === 2) {
    const input = message.data;
    if (/(^|\s)(?:[+-]\w|(?:title|text|tags):\S)|[~^]\d+|\*/i.test(input)) {
      if (!advanced) {
        const path = new URL(location.href).searchParams.get("advanced");
        const url = new URL(location.origin);
        url.pathname = path;
        advanced = new Worker(url);
        advanced.onmessage = ({ data }) => {
          if (data.type === 3 && requests.shift() === pending) postMessage(data);
        };
        advanced.postMessage(setup);
      }
      requests.push(message);
      advanced.postMessage(message);
    } else {
      postMessage({ type: 3, data: search(input) });
    }
  }
};
