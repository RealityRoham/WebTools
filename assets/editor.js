import CodeMirror from "codemirror";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/material-darker.css";
import "codemirror/mode/xml/xml";
import "codemirror/mode/javascript/javascript";
import "codemirror/mode/css/css";
import "codemirror/mode/htmlmixed/htmlmixed";
import "codemirror/mode/jsx/jsx";
import "codemirror/addon/edit/matchbrackets";
import "codemirror/addon/edit/closebrackets";
import "codemirror/addon/dialog/dialog";
import "codemirror/addon/dialog/dialog.css";
import "codemirror/addon/search/searchcursor";
import "codemirror/addon/search/search";
import "codemirror/addon/search/jump-to-line";
import {
  $,
  main,
  btn,
  esc,
  copy,
  download,
  heading,
  preview,
  get,
  save,
  source,
  colors,
  debounce,
  toast,
} from "./common.js";
import { convert } from "./convert.js";
export default function editor({ x, items, page }) {
  const react = page === "react",
    key = "draft:" + page + x.id,
    raw = source(x),
    initial = react ? get("draft:editor" + x.id, raw) : raw;
  const generated = convert(initial);
  if (react && get("origin:" + x.id, null) !== JSON.stringify(initial)) {
    if (get(key, null))
      toast("HTML changed. Reset to regenerate React from the latest draft.");
    else save("origin:" + x.id, JSON.stringify(initial));
  }
  let orig = react ? { jsx: generated.jsx, css: initial.css } : initial;
  let files = get(key, orig),
    active = Object.keys(files)[0],
    control,
    paused = false,
    docs = {};
  main.innerHTML = `<div class="row"><a href="#library">← Library</a> / ${
    x.cat
  }</div><br>${heading(
    (react ? "React · " : "") + x.name,
    x.desc + " · " + x.author + " · Modern Chrome, Safari, Firefox & Edge"
  )}
<div class="row"><a href="#playground/${x.id}">Motion controls ↗</a><a href="#${
    react ? "editor" : "react"
  }/${x.id}">${react ? "HTML source" : "Convert to React"} ↗</a></div>
${
  react
    ? '<p id="warning">' +
      esc(generated.warnings) +
      " Browser preview expects function App and global React. Use the project export for imports.</p>"
    : ""
}
<div class="split"><section><div class="toolbar" id="files">${Object.keys(files)
    .map(
      (k) =>
        '<button data-file="' +
        k +
        '">' +
        (k === "jsx" ? "JSX / TSX" : k.toUpperCase()) +
        "</button>"
    )
    .join("")}${btn("copy", "Copy current tab")}${btn(
    "download",
    "Download tab"
  )}<button id="format">Format</button></div><div id="cm"></div>
<div class="toolbar">${["undo", "redo", "find", "replace", "reset"]
    .map((k) => '<button data-cmd="' + k + '">' + k + "</button>")
    .join("")}</div></section>
<section><div class="toolbar">${btn("rotate-ccw", "Restart")}${btn(
    "pause",
    "Pause CSS animations"
  )}${btn(
    "maximize",
    "Fullscreen"
  )}<button id="export" class="primary">Export ZIP</button>${
    react
      ? '<select id="ext" aria-label="Extension"><option>jsx</option><option>tsx</option></select><label><span><input type="checkbox" id="module"> Modules</span></label>'
      : ""
  }</div><div class="canvas" style="--bg:${
    colors[x.bg]
  }"></div><pre id="console" aria-live="polite"></pre></section></div><label>Panel width<input id="width" type="range" min="30" max="70" value="50"></label>
<h2>Related motion</h2><div class="row">${
    items
      .filter((y) => y.cat === x.cat && x !== y)
      .slice(0, 5)
      .map((y) => '<a href="#' + page + "/" + y.id + '">' + y.name + "</a>")
      .join("") || '<a href="#library">All examples</a>'
  }</div>`;
  const canvas = $(".canvas"),
    out = $("#console");
  const log = (v) => (out.textContent += v + "\n");
  function run() {
    if (!canvas.isConnected) return;
    out.textContent = "";
    paused = false;
    $("[data-act=pause]").textContent = "Pause";
    control = preview(canvas, files, log);
  }
  const update = debounce(run, 420);
  const cm = CodeMirror($("#cm"), {
    lineNumbers: true,
    matchBrackets: true,
    autoCloseBrackets: true,
    lineWrapping: true,
    indentUnit: 2,
    extraKeys: {
      "Ctrl-F": "find",
      "Cmd-F": "find",
      "Ctrl-H": "replace",
      Tab: "indentMore",
    },
  });
  function theme() {
    cm.setOption(
      "theme",
      document.documentElement.dataset.theme === "dark"
        ? "material-darker"
        : "default"
    );
  }
  theme();
  let observer = new MutationObserver(theme);
  observer.observe(document.documentElement, { attributes: true });
  function tab(k) {
    active = k;
    if (!docs[k]) {
      let d = (docs[k] = new CodeMirror.Doc(
        files[k],
        {
          js: "javascript",
          css: "css",
          html: "htmlmixed",
          jsx: { name: "jsx", base: { name: "javascript", typescript: true } },
        }[k]
      ));
      d.on("change", () => {
        files[k] = d.getValue();
        save(key, files);
        update();
      });
    }
    cm.swapDoc(docs[k]);
    for (const b of $("#files").querySelectorAll("[data-file]"))
      b.classList.toggle("selected", b.dataset.file === k);
  }
  tab(active);
  run();
  $("#width").oninput = (e) => {
    $(".split").style.gridTemplateColumns = e.target.value + "% minmax(0,1fr)";
    cm.refresh();
  };
  main.onclick = async (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    let { file, cmd, act } = b.dataset;
    if (file) tab(file);
    if (cmd === "reset") {
      if (react) save("origin:" + x.id, JSON.stringify(initial));
      files = { ...orig };
      docs = {};
      save(key, files);
      tab(active);
      run();
    } else if (cmd) cm.execCommand(cmd);
    if (act === "copy") copy(files[active]);
    if (act === "download")
      download(
        x.id + "." + (active === "jsx" ? $("#ext").value : active),
        files[active]
      );
    if (act === "maximize") canvas.requestFullscreen?.();
    if (act === "rotate-ccw") run();
    if (act === "pause") {
      paused = !paused;
      control(paused ? "pause" : "play");
      b.textContent = paused ? "Play" : "Pause";
    }
    if (b.id === "format") {
      try {
        const { format } = await import("./format.js");
        cm.setValue(format(cm.getValue(), active));
      } catch (err) {
        log(err.message);
      }
    }
    if (b.id === "export") {
      const { default: Zip } = await import("jszip"),
        z = new Zip();
      if (react) {
        let ext = $("#ext").value,
          modules = $("#module").checked,
          style = modules ? "style.module.css" : "style.css";
        let body = files.jsx;
        if (modules) {
          body = body.replace(
            /className=\{("(?:[^"\\]|\\.)*")\}/g,
            (_, v) =>
              "className={" +
              JSON.parse(v)
                .split(/\s+/)
                .map((c) => "styles[" + JSON.stringify(c) + "]")
                .join(' + " " + ') +
              "}"
          );
          body = body.replace(
            '"wt-root " + className',
            '(styles["wt-root"] || "wt-root") + " " + className'
          );
          toast("Review global selectors and JS in CSS Modules");
        }
        z.file(
          "package.json",
          JSON.stringify(
            {
              private: true,
              scripts: { dev: "vite", build: "vite build" },
              dependencies: {
                react: "18.3.1",
                "react-dom": "18.3.1",
                vite: "^6.4.0",
              },
            },
            null,
            2
          )
        );
        z.file(
          "App." + ext,
          'import React from "react";\nimport ' +
            (modules ? "styles from " : "") +
            '"./' +
            style +
            '";\n' +
            body +
            "\nexport default App;\n"
        );
        z.file(
          "main.jsx",
          'import React from "react";import {createRoot} from "react-dom/client";import App from "./App.' +
            ext +
            '";createRoot(document.querySelector("#root")).render(<App/>);'
        );
        z.file(
          "index.html",
          '<!doctype html><meta charset="utf-8"><div id="root"></div><script type="module" src="/main.jsx"></script>'
        );
        z.file(
          style,
          modules
            ? files.css.replace(
                "#root,.wt-root{display:contents}",
                ":global(#root),.wt-root{display:contents}"
              )
            : files.css
        );
      } else {
        z.file(
          "index.html",
          '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="style.css"><body>' +
            files.html +
            '<script src="app.js"></script>'
        );
        z.file("style.css", files.css);
        z.file("app.js", files.js);
      }
      z.file(
        "SOURCE.txt",
        x.author +
          " / " +
          x.name +
          "\nReview original license before distribution.\n" +
          generated.warnings
      );
      z.file(
        "LICENSES.md",
        await fetch("docs/LICENSES.md").then((r) => r.text())
      );
      download(x.id + ".zip", await z.generateAsync({ type: "blob" }));
    }
  };
  return () => observer.disconnect();
}
