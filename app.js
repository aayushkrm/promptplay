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
const genreSelect = document.getElementById("genre-filter");
const sortSelect = document.getElementById("sort-select");
const clearButton = document.getElementById("clear-filters");
const emptyClearButton = document.getElementById("empty-clear");
const randomButton = document.getElementById("random-game");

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
let activeGenre = "all";
let activeSort = "title-asc";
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
  if (activeGenre !== "all" && (game.genre || "Game") !== activeGenre) return false;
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
  const heading = el("h3");
  const titleLink = el("a", "card-title-link", game.title);
  titleLink.href = game.playUrl;
  titleLink.target = "_blank";
  titleLink.rel = "noopener";
  heading.appendChild(titleLink);
  body.appendChild(heading);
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

function applySort(list) {
  const out = [...list];
  if (activeSort === "title-desc") {
    out.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
  } else if (activeSort === "genre") {
    out.sort(
      (a, b) =>
        (a.genre || "").localeCompare(b.genre || "") ||
        (a.title || "").localeCompare(b.title || ""),
    );
  } else {
    out.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  }
  return out;
}

function buildGenreOptions() {
  const counts = new Map();
  games.forEach((g) => {
    const genre = g.genre || "Game";
    counts.set(genre, (counts.get(genre) || 0) + 1);
  });
  [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .forEach(([genre, count]) => {
      const option = document.createElement("option");
      option.value = genre;
      option.textContent = genre + " (" + count + ")";
      genreSelect.appendChild(option);
    });
}

function updateChipCounts() {
  chips.forEach((chip) => {
    if (!chip.dataset.label) chip.dataset.label = chip.textContent.trim();
    const filter = chip.dataset.filter;
    const count = games.filter((g) => FILTERS[filter](toolText(g))).length;
    chip.textContent = chip.dataset.label + " (" + count + ")";
  });
}

function getStored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveState() {
  try {
    localStorage.setItem("pp-filter", activeFilter);
    localStorage.setItem("pp-genre", activeGenre);
    localStorage.setItem("pp-sort", activeSort);
  } catch {
    /* storage can be unavailable in private windows */
  }
  const params = new URLSearchParams();
  const query = searchInput.value.trim();
  if (query) params.set("q", query);
  if (activeFilter !== "all") params.set("tool", activeFilter);
  if (activeGenre !== "all") params.set("genre", activeGenre);
  if (activeSort !== "title-asc") params.set("sort", activeSort);
  const qs = params.toString();
  window.history.replaceState(null, "", qs ? "?" + qs : window.location.pathname);
}

function hasActiveFilters() {
  return (
    searchInput.value.trim() !== "" ||
    activeFilter !== "all" ||
    activeGenre !== "all" ||
    activeSort !== "title-asc"
  );
}

function resetFilters() {
  searchInput.value = "";
  activeFilter = "all";
  activeGenre = "all";
  activeSort = "title-asc";
  chips.forEach((c) =>
    c.setAttribute("aria-pressed", String(c.dataset.filter === "all")),
  );
  genreSelect.value = "all";
  sortSelect.value = "title-asc";
  visibleLimit = 60;
  saveState();
  render();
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
  const filtered = applySort(games.filter(matches));
  clearButton.hidden = !hasActiveFilters();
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
    saveState();
    render();
  });
});

let searchTimer = null;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    visibleLimit = 60;
    saveState();
    render();
  }, 120);
});

genreSelect.addEventListener("change", () => {
  activeGenre = genreSelect.value;
  visibleLimit = 60;
  saveState();
  render();
});

sortSelect.addEventListener("change", () => {
  activeSort = sortSelect.value;
  visibleLimit = 60;
  saveState();
  render();
});

clearButton.addEventListener("click", resetFilters);
emptyClearButton.addEventListener("click", resetFilters);

randomButton.addEventListener("click", () => {
  const pool = games.filter(matches);
  if (!pool.length) return;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  window.open(pick.playUrl, "_blank", "noopener");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
  event.preventDefault();
  searchInput.focus();
  searchInput.select();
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
    buildGenreOptions();
    updateChipCounts();

    const params = new URLSearchParams(window.location.search);
    const toolParam = params.get("tool");
    const storedTool = getStored("pp-filter");
    if (toolParam && FILTERS[toolParam]) activeFilter = toolParam;
    else if (storedTool && FILTERS[storedTool]) activeFilter = storedTool;

    const genreValues = [...genreSelect.options].map((o) => o.value);
    const genreParam = params.get("genre");
    const storedGenre = getStored("pp-genre");
    if (genreParam && genreValues.includes(genreParam)) activeGenre = genreParam;
    else if (storedGenre && genreValues.includes(storedGenre)) activeGenre = storedGenre;

    const sortValues = ["title-asc", "title-desc", "genre"];
    const sortParam = params.get("sort");
    const storedSort = getStored("pp-sort");
    if (sortValues.includes(sortParam)) activeSort = sortParam;
    else if (sortValues.includes(storedSort)) activeSort = storedSort;

    chips.forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.filter === activeFilter)),
    );
    genreSelect.value = activeGenre;
    sortSelect.value = activeSort;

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
