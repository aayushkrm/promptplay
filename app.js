"use strict";

const grid = document.getElementById("grid");
const searchInput = document.getElementById("search");
const chips = document.querySelectorAll("[data-filter]");
const emptyNote = document.getElementById("empty");
const errorNote = document.getElementById("load-error");
const resultCount = document.getElementById("result-count");
const gameCount = document.getElementById("game-count");
const moreButton = document.getElementById("show-more");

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

function renderCard(game) {
  const card = el("article", "card");

  card.appendChild(el("span", "genre", game.genre || "Game"));
  card.appendChild(el("h3", null, game.title));
  card.appendChild(el("p", null, game.description));

  const badges = el("div", "badges");
  const tools = game.builtWith || [];
  if (tools.length) {
    tools.forEach((tool) => badges.appendChild(el("span", "badge", tool)));
  } else {
    badges.appendChild(el("span", "badge muted", "Tool not stated"));
  }
  card.appendChild(badges);

  const links = el("div", "card-links");
  const play = el("a", "play", "Play →");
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
  card.appendChild(links);

  return card;
}

function render() {
  const filtered = games.filter(matches);
  const visible = filtered.slice(0, visibleLimit);
  grid.replaceChildren(...visible.map(renderCard));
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

searchInput.addEventListener("input", () => {
  visibleLimit = 60;
  render();
});

moreButton.addEventListener("click", () => {
  visibleLimit += 60;
  render();
});

fetch("games.json", { cache: "no-store" })
  .then((res) => {
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  })
  .then((data) => {
    games = Array.isArray(data) ? data : [];
    gameCount.textContent = String(games.length);
    render();
  })
  .catch(() => {
    gameCount.textContent = "—";
    errorNote.hidden = false;
    resultCount.textContent = "";
  });
