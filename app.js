"use strict";

const grid = document.getElementById("grid");
const searchInput = document.getElementById("search");
const chips = document.querySelectorAll("[data-filter]");
const emptyNote = document.getElementById("empty");
const errorNote = document.getElementById("load-error");
const resultCount = document.getElementById("result-count");
const gameCount = document.getElementById("game-count");
const moreButton = document.getElementById("show-more");
const featuredRail = document.getElementById("featured-rail");
const toTopButton = document.getElementById("to-top");

const FEATURED_TITLES = [
  "A Game About Capybaras Delivering Food",
  "Shards of Stone",
  "Eyrie",
  "1 in 8 Billion",
  "DOOMscroll",
  "Krampusnacht",
  "A Day on the Coral Reef",
];

let games = [];
let activeFilter = "all";
let visibleLimit = 60;

const FILTERS = {
  all: () => true,
  claude: (tools) => tools.includes("claude"),
  openai: (tools) =>
    tools.includes("chatgpt") || tools.includes("codex") || tools.includes("gpt"),
  cursor: (tools) => tools.includes("cursor"),
  gemini: (tools) => tools.includes("gemini"),
  other: (tools) =>
    !/claude|chatgpt|codex|gpt|cursor|gemini/.test(tools),
};

function toolText(game) {
  return (game.builtWith || []).join(" ").toLowerCase();
}

function matches(game) {
  const query = searchInput.value.trim().toLowerCase();
  if (!FILTERS[activeFilter](toolText(game))) return false;
  if (!query) return true;
  const haystack = [
    game.title,
    game.description,
    game.genre,
    (game.builtWith || []).join(" "),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

const TILE_COLORS = [
  [/action|platformer/, ["#ff3b30", "#ff8a00"]],
  [/racing|driving/, ["#00c2ff", "#0066ff"]],
  [/shooter|fps/, ["#e01e37", "#7a0c1e"]],
  [/puzzle|word|quiz/, ["#8b5cf6", "#4c1d95"]],
  [/arcade/, ["#ec4899", "#7c3aed"]],
  [/simulation|builder|tycoon/, ["#2dd4bf", "#0f766e"]],
  [/rpg|adventure/, ["#f59e0b", "#b45309"]],
  [/horror/, ["#7c3aed", "#111827"]],
  [/strategy|rts|moba/, ["#34d399", "#065f46"]],
  [/card|board/, ["#818cf8", "#3730a3"]],
  [/sports/, ["#22c55e", "#15803d"]],
  [/flight|space/, ["#7dd3fc", "#0369a1"]],
  [/exploration|open world|sandbox/, ["#a78bfa", "#4338ca"]],
  [/music|rhythm/, ["#f472b6", "#9d174d"]],
  [/comedy|party/, ["#facc15", "#a16207"]],
];

function tileColors(genre) {
  const g = (genre || "").toLowerCase();
  for (const [pattern, colors] of TILE_COLORS) {
    if (pattern.test(g)) return colors;
  }
  return ["#8b5cf6", "#312e81"];
}

function monogram(title) {
  const words = String(title || "?").replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  if (/^\d/.test(words[0])) return words[0].slice(0, 2).toUpperCase();
  return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function renderCard(game) {
  const card = el("article", "card");

  const tile = el("div", "tile");
  const [c1, c2] = tileColors(game.genre);
  tile.style.background = "linear-gradient(135deg, " + c1 + ", " + c2 + ")";
  tile.appendChild(el("span", "tile-mono", monogram(game.title)));
  tile.appendChild(el("span", "tile-genre", game.genre || "Game"));

  const tileLink = el("a", "tile-link");
  tileLink.href = game.playUrl;
  tileLink.target = "_blank";
  tileLink.rel = "noopener";
  tileLink.setAttribute("aria-label", "Play " + game.title);
  if (game.thumbnail) {
    const img = el("img", "tile-img");
    img.loading = "lazy";
    img.decoding = "async";
    img.width = 800;
    img.height = 500;
    img.alt = "";
    img.src = game.thumbnail;
    img.addEventListener("error", () => img.remove());
    tileLink.appendChild(img);
  }
  tile.appendChild(tileLink);
  card.appendChild(tile);

  const body = el("div", "card-body");
  card.appendChild(body);
  body.appendChild(el("h3", null, game.title));
  body.appendChild(el("p", null, game.description));

  const badges = el("div", "badges");
  const tools = game.builtWith || [];
  if (tools.length) {
    tools.forEach((tool) => badges.appendChild(el("span", "badge", tool)));
  } else {
    badges.appendChild(el("span", "badge muted", "Tool not stated"));
  }
  body.appendChild(badges);

  const links = el("div", "card-links");
  const play = el("a", "play", "Play now →");
  play.href = game.playUrl;
  play.target = "_blank";
  play.rel = "noopener";
  play.setAttribute("aria-label", "Play " + game.title);
  links.appendChild(play);

  if (game.sourceUrl) {
    const source = el("a", "source", "Source");
    source.href = game.sourceUrl;
    source.target = "_blank";
    source.rel = "noopener";
    links.appendChild(source);
  }

  if (game.postUrl) {
    const post = el("a", "source", "Post");
    post.href = game.postUrl;
    post.target = "_blank";
    post.rel = "noopener";
    links.appendChild(post);
  }
  body.appendChild(links);

  return card;
}

function renderFeatured() {
  const byTitle = new Map(games.map((g) => [g.title, g]));
  const cards = [];
  FEATURED_TITLES.forEach((title, index) => {
    const game = byTitle.get(title);
    if (!game) return;

    const card = el("article", "featured-card");
    const [c1, c2] = tileColors(game.genre);
    card.style.background = "linear-gradient(135deg, " + c1 + ", " + c2 + ")";

    const featuredLink = el("a", "featured-link");
    featuredLink.href = game.playUrl;
    featuredLink.target = "_blank";
    featuredLink.rel = "noopener";
    featuredLink.setAttribute("aria-label", "Play " + game.title);
    if (game.thumbnail) {
      const img = el("img", "featured-img");
      img.decoding = "async";
      img.width = 800;
      img.height = 500;
      img.alt = "";
      if (index === 0) {
        img.loading = "eager";
        img.fetchPriority = "high";
      } else {
        img.loading = "lazy";
      }
      img.src = game.thumbnail;
      img.addEventListener("error", () => img.remove());
      featuredLink.appendChild(img);
    }
    card.appendChild(featuredLink);

    const info = el("div", "featured-info");
    const tags = el("div", "featured-tags");
    tags.appendChild(el("span", "f-tag", "★ Featured"));
    tags.appendChild(el("span", "f-genre", game.genre || "Game"));
    info.appendChild(tags);
    info.appendChild(el("h3", null, game.title));
    info.appendChild(el("p", null, game.description));

    const links = el("div", "card-links");
    const play = el("a", "play", "Play now →");
    play.href = game.playUrl;
    play.target = "_blank";
    play.rel = "noopener";
    play.setAttribute("aria-label", "Play " + game.title);
    links.appendChild(play);
    const tools = (game.builtWith || []).join(" · ");
    if (tools) links.appendChild(el("span", "f-tools", tools));
    info.appendChild(links);

    card.appendChild(info);
    cards.push(card);
  });
  featuredRail.replaceChildren(...cards);
}

function render() {
  const filtered = games.filter(matches);
  const visible = filtered.slice(0, visibleLimit);
  grid.replaceChildren(
    ...visible.map((game, index) => {
      const card = renderCard(game);
      card.style.animationDelay = Math.min(index * 35, 420) + "ms";
      return card;
    }),
  );
  emptyNote.hidden = filtered.length > 0;
  moreButton.hidden = visible.length >= filtered.length;
  resultCount.textContent =
    filtered.length === games.length
      ? games.length + " games"
      : filtered.length + " of " + games.length + " games";
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    activeFilter = chip.dataset.filter;
    chips.forEach((c) =>
      c.setAttribute("aria-pressed", String(c === chip)),
    );
    visibleLimit = 60;
    render();
  });
});

let searchTimer = null;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    visibleLimit = 60;
    render();
  }, 120);
});

const initialQuery = new URLSearchParams(window.location.search).get("q");
if (initialQuery) searchInput.value = initialQuery;

window.addEventListener(
  "scroll",
  () => {
    toTopButton.hidden = window.scrollY < 700;
  },
  { passive: true },
);

toTopButton.addEventListener("click", () => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
});

moreButton.addEventListener("click", () => {
  visibleLimit += 60;
  render();
});

fetch("games.json")
  .then((res) => {
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  })
  .then((data) => {
    games = Array.isArray(data) ? data : [];
    gameCount.textContent = String(games.length);
    renderFeatured();
    render();
  })
  .catch(() => {
    gameCount.textContent = "—";
    errorNote.hidden = false;
    resultCount.textContent = "";
    grid.replaceChildren();
    featuredRail.replaceChildren();
  });
