import icons from "./icons.js";
export const $ = (s, p = document) => p.querySelector(s),
  all = (s, p = document) => [...p.querySelectorAll(s)],
  main = $("main");
export const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const icon = (k) =>
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;
export const btn = (k, title, id = "", label = "") =>
  `<button type="button" title="${title}" aria-label="${title}" data-act="${
    id || k
  }">${icon(k)}${label}</button>`;
export const get = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem("wt:" + k)) ?? d;
  } catch {
    return d;
  }
};
export function save(k, v) {
  try {
    localStorage.setItem("wt:" + k, JSON.stringify(v));
  } catch {
    toast("Local storage unavailable");
  }
}
let timer;
export function toast(msg) {
  let t = $("[role=status]");
  t.textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => (t.textContent = ""), 2500);
}
export async function copy(v) {
  try {
    await navigator.clipboard.writeText(v);
    toast("Copied to clipboard");
  } catch {
    prompt("Copy this text", v);
  }
}
export function download(name, v) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    v instanceof Blob ? v : new Blob([v], { type: "text/plain" })
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
export const base =
  "body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:system-ui;color:#202028}#root,.wt-root{display:contents}button{cursor:pointer}";
export const reduce =
  "@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;animation-delay:0s!important}}";
export const source = (x) => ({
  html: x.html,
  css: base + "\n" + x.css + "\n" + reduce,
  js: x.js,
});
export function preview(host, data, log = () => {}) {
  const frame = document.createElement("iframe");
  frame.title = data.name || "Live preview";
  frame.setAttribute("sandbox", "allow-scripts");
  let port;
  frame.onload = () => {
    if (port || !frame.isConnected) return;
    const ch = new MessageChannel();
    port = ch.port1;
    port.onmessage = (e) => {
      if (frame.isConnected && typeof e.data === "string") log(e.data);
    };
    frame.contentWindow.postMessage(
      { theme: document.documentElement.dataset.theme, ...data },
      "*",
      [ch.port2]
    );
  };
  frame.src = "assets/runner.html";
  host.replaceChildren(frame);
  return (action) => port?.postMessage(action);
}
export const select = (id, arr, current) =>
  `<select aria-label="${id}" id="${id}">${arr
    .map((a) => `<option ${a === current ? "selected" : ""}>${esc(a)}</option>`)
    .join("")}</select>`;
export function debounce(fn, ms = 240) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}
export const heading = (title, desc) =>
  `<h1>${esc(title)}</h1><p>${esc(desc)}</p>`;
export const colors = [
  "#eee9ff",
  "#f3f2ee",
  "#ffebe4",
  "#ddf7f0",
  "#e4edff",
  "#fff1d7",
  "#fce5f2",
  "#eaf6d9",
];
