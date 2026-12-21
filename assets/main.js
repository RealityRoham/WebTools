import {
  $,
  all,
  main,
  icon,
  btn,
  get,
  save,
  toast,
  esc,
  preview,
  source,
  colors,
  select,
  heading,
} from "./common.js";
const repo = "https://github.com/RealityRoham/WebTools";
const pages = {
  library: ["layers", "Motion library"],
  playground: ["sliders-horizontal", "Playground"],
  editor: ["code-xml", "Code editor"],
  react: ["box", "React studio"],
  colors: ["palette", "Color studio"],
  tools: ["wrench", "Developer tools"],
  saved: ["bookmark", "Saved"],
  recent: ["clock-3", "Recently viewed"],
  about: ["info", "About"],
};
let mode = get("theme", "System"),
  system = matchMedia("(prefers-color-scheme:dark)");
function theme() {
  document.documentElement.dataset.theme =
    mode === "System"
      ? system.matches
        ? "dark"
        : "light"
      : mode.toLowerCase();
  $("#theme").innerHTML = icon(
    { System: "monitor", Light: "sun", Dark: "moon" }[mode]
  );
  $("#theme").title = "Theme · " + mode;
}
$("header").innerHTML =
  btn("menu", "Navigation") +
  '<button id="search">' +
  icon("search") +
  'Search WebTools… <kbd>⌘ K</kbd></button><a class="github" href="' +
  repo +
  '" target="_blank" rel="noopener">GitHub ' +
  icon("arrow-up-right") +
  '</a><button id="theme" aria-label="Change theme"></button>';
theme();
system.onchange = theme;
$("#theme").onclick = () => {
  mode = (
    system.matches
      ? { System: "Light", Light: "Dark", Dark: "System" }
      : { System: "Dark", Dark: "Light", Light: "System" }
  )[mode];
  save("theme", mode);
  theme();
  if (["library", "saved", "recent"].includes(page)) draw();
};
$("[data-act=menu]").onclick = () => document.body.classList.toggle("open");
document.addEventListener("click", (e) => {
  if (!e.target.closest("aside,[data-act=menu]") || e.target.closest("nav a"))
    document.body.classList.remove("open");
});
const items = await fetch("data/motion.json").then((r) => r.json());
let saved = get("saved", []),
  recent = get("recent", []),
  view = get("view", "grid"),
  sort = get("sort", "Featured"),
  cat = "All",
  query = "",
  tag = "All sources",
  filter = "Any",
  limit = 18,
  page,
  dispose,
  version = 0;
const tools = (await import("./names.js")).default;
const links = [
  ...Object.entries(pages).map(([id, [i, name]]) => ({ id, i, name })),
  ...tools.map((name, i) => ({ id: "tools/" + i, i: "wrench", name })),
  ...items.map((x) => ({ ...x, id: "editor/" + x.id, i: "layers" })),
];
let palette = $("#palette");
function command() {
  palette.innerHTML =
    '<div class="row">' +
    icon("search") +
    '<input placeholder="Search animations and tools…" aria-label="Search everything">' +
    btn("x", "Close") +
    "</div><section></section>";
  let input = $("input", palette);
  input.oninput = () => {
    let matches = links.filter((x) =>
      [x.name, x.cat, x.desc, x.tags]
        .join(" ")
        .toLowerCase()
        .includes(input.value.toLowerCase())
    );
    $("section", palette).innerHTML =
      matches
        .slice(0, 50)
        .map(
          (x) =>
            `<a href="#${x.id}">${icon(x.i)}${esc(x.name)}<small>${
              x.cat || ""
            }</small></a>`
        )
        .join("") || "<p>No matches</p>";
  };
  input.oninput();
  palette.showModal();
  input.focus();
  palette.onclick = (e) => {
    if (e.target.closest("button,a")) palette.close();
  };
  palette.onkeydown = (e) => {
    let a = all("a", palette),
      i = a.indexOf(document.activeElement);
    if (e.key === "Enter" && i < 0) a[0]?.click();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      (a[i + (e.key === "ArrowDown" ? 1 : -1)] || input).focus();
    }
  };
}
$("#search").onclick = command;
window.onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    command();
  }
  if (e.key === "Escape") document.body.classList.remove("open");
};
function nav() {
  $("nav").innerHTML = Object.entries(pages)
    .map(
      ([id, [i, n]], idx) =>
        ([0, 6, 8].includes(idx)
          ? "<small>" +
            { 0: "Workspace", 6: "Collection", 8: "Project" }[idx] +
            "</small>"
          : "") +
        `<a class="${page === id ? "active" : ""}" href="#${id}">${icon(
          i
        )}${n}${id === "saved" ? "<em>" + saved.length + "</em>" : ""}</a>`
    )
    .join("");
}
let observer = new IntersectionObserver(
  (entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (!target.isConnected) return;
      if (isIntersecting) {
        let x = items.find((i) => i.id === target.dataset.id);
        target.control = preview(target, source(x));
      } else target.replaceChildren();
    }),
  { rootMargin: "80px" }
);
function gallery() {
  main.innerHTML =
    heading(
      pages[page][1],
      page === "library"
        ? "Explore, customize and copy animations for your next project."
        : page === "saved"
        ? "Your bookmarked animations on this device."
        : "Pick up where you left off."
    ) +
    `<div class="bar"><div class="tabs">${[
      "All",
      "Buttons",
      "Loaders",
      "Text",
      "3D",
      "Navigation",
    ]
      .map((c) => `<button data-cat="${c}">${c}</button>`)
      .join("")}${select(
      "category",
      ["More", ...new Set(items.map((x) => x.cat))],
      cat
    )}</div><div class="row">${select(
      "sort",
      ["Featured", "Newest", "A–Z"],
      sort
    )}${btn("layout-grid", "Grid", "grid")}${btn("list", "List")}</div></div>
<div class="filters">${icon(
      "search"
    )}<input id="query" aria-label="Filter animations" placeholder="Filter animations…" value="${esc(
      query
    )}">${select(
      "source",
      ["All sources", ...new Set(items.map((x) => x.author))],
      tag
    )}${select(
      "language",
      ["Any", "CSS", "JavaScript"],
      filter
    )}</div><section id="cards"></section><button id="more">Load more</button>`;
  $("#query").oninput = (e) => {
    query = e.target.value;
    draw();
  };
  $("#category").onchange = (e) => {
    cat = e.target.value === "More" ? "All" : e.target.value;
    draw();
  };
  $("#sort").onchange = (e) => {
    sort = e.target.value;
    save("sort", sort);
    draw();
  };
  $("#source").onchange = (e) => {
    tag = e.target.value;
    draw();
  };
  $("#language").onchange = (e) => {
    filter = e.target.value;
    draw();
  };
  main.onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    let card = b.closest("article"),
      k = b.dataset.act;
    if (b.dataset.cat) {
      cat = b.dataset.cat;
      draw();
    }
    if (["grid", "list"].includes(k)) {
      view = k;
      save("view", view);
      draw();
    }
    if (k === "bookmark") {
      let id = card.dataset.key;
      saved = saved.includes(id)
        ? saved.filter((v) => v !== id)
        : [id, ...saved];
      save("saved", saved);
      nav();
      b.classList.toggle("marked");
      b.setAttribute("aria-pressed", saved.includes(id));
      toast(
        saved.includes(id) ? "Saved to collection" : "Removed from collection"
      );
      if (page === "saved") draw();
    }
    if (k === "rotate-ccw") {
      let host = $(".stage", card);
      host.control = preview(
        host,
        source(items.find((x) => x.id === card.dataset.key))
      );
    }
    if (b.id === "more") {
      limit += 18;
      draw(false);
    }
    if (b.id === "reset") {
      cat = "All";
      query = "";
      filter = "Any";
      tag = "All sources";
      gallery();
    }
  };
  draw();
}
function draw(reset = true) {
  if (reset) limit = 18;
  all("[data-cat]").forEach((b) =>
    b.classList.toggle("selected", b.dataset.cat === cat)
  );
  $("#category").value = all("[data-cat]").some((b) => b.dataset.cat === cat)
    ? "More"
    : cat;
  for (let v of ["grid", "list"])
    $("[data-act=" + v + "]").classList.toggle("selected", view === v);
  let results = (
    page === "library"
      ? items
      : (page === "saved" ? saved : recent).map((id) =>
          items.find((v) => v.id === id)
        )
  ).filter(
    (x) =>
      x &&
      (cat === "All" || x.cat === cat) &&
      (tag === "All sources" || x.author === tag) &&
      (filter === "Any" || x.tags.includes(filter)) &&
      [x.name, x.desc, x.tags]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );
  if (sort === "Newest") results.reverse();
  if (sort === "A–Z") results.sort((a, b) => a.name.localeCompare(b.name));
  $("h1").innerHTML = pages[page][1] + " <em>" + results.length + "</em>";
  let root = $("#cards");
  root.className = view;
  if (reset) {
    observer.disconnect();
    root.replaceChildren();
  }
  for (let x of results.slice(reset ? 0 : limit - 18, limit)) {
    let el = document.createElement("article");
    el.dataset.key = x.id;
    el.innerHTML = `<div class="stage" style="--bg:${colors[x.bg]}" data-id="${
      x.id
    }"></div><div class="meta"><a href="#editor/${x.id}">${esc(x.name)}<small>${
      x.cat
    } <span>·</span> ${x.js ? "JS" : "CSS"}</small></a>${btn(
      "rotate-ccw",
      "Replay"
    )}${btn(
      "bookmark",
      "Save animation"
    )}<a class="code" title="View code" aria-label="View code" href="#editor/${
      x.id
    }">${icon("code-xml")}</a></div>`;
    let b = $("[data-act=bookmark]", el);
    b.classList.toggle("marked", saved.includes(x.id));
    b.setAttribute("aria-pressed", saved.includes(x.id));
    root.append(el);
    observer.observe($(".stage", el));
  }
  if (!results.length)
    root.innerHTML =
      '<div class="empty">' +
      icon("layers") +
      '<h2>No animations here yet</h2><button id="reset">Clear filters</button> <a href="#library">Browse library</a></div>';
  $("#more").hidden = results.length <= limit;
}
async function route() {
  const run = ++version;
  dispose?.();
  dispose = null;
  observer.disconnect();
  main.onclick = null;
  main.oninput = null;
  main.onchange = null;
  let [key, id] = location.hash.slice(1).split("?")[0].split("/");
  page = Object.hasOwn(pages, key) ? key : "library";
  document.title = pages[page][1] + " · WebTools";
  nav();
  window.scrollTo(0, 0);
  main.innerHTML = '<div class="loading"></div>';
  if (["library", "saved", "recent"].includes(page)) {
    gallery();
    return;
  }
  if (page === "about") {
    main.innerHTML =
      heading("WebTools", "Design. Animate. Build.") +
      '<section class="panel"><h2>Created by RohaM</h2><p>Browse motion, open an example with the code icon and experiment locally. Press Ctrl / ⌘ + K to jump between tools.</p><p>Code drafts, bookmarks and preferences live in this browser. Verify redistribution rights before publishing supplied samples.</p><a href="' +
      repo +
      '">RealityRoham / WebTools ↗</a> · <a href="THIRD_PARTY_NOTICES.md">Credits</a></section>';
    return;
  }
  let x = items.find((a) => a.id === id) || items[0];
  if (["editor", "react", "playground"].includes(page)) {
    recent = [x.id, ...recent.filter((i) => i !== x.id)].slice(0, 40);
    save("recent", recent);
  }
  let mod = await {
    tools: () => import("./tools.js"),
    colors: () => import("./colors.js"),
    playground: () => import("./play.jsx"),
    editor: () => import("./editor.js"),
    react: () => import("./editor.js"),
  }[page]();
  if (run === version) dispose = mod.default({ items, x, page, id });
}
window.onhashchange = route;
route();
