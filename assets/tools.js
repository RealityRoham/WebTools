import {
  $,
  all,
  main,
  esc,
  select,
  heading,
  preview,
  copy,
  download,
  base,
  reduce,
  debounce,
} from "./common.js";
import tools from "./names.js";
const sample =
  "<h2>Hello WebTools</h2><p>Resize the viewport to test this layout.</p>";
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="150"><path fill="#6247ed" d="M50 5 96 90H4Z"/></svg>';
const c = "#6247ed",
  bg = "#e6e8f2",
  shadow = {
    X: [8, -60, 60],
    Y: [12, -60, 60],
    Blur: [24, 0, 100],
    Color: "#30124e",
    Opacity: [30, 0, 100],
  },
  duration = {
    Seconds: [1.2, 0.1, 6, 0.1],
    Ease: ["ease", "linear", "ease-in", "ease-out", "ease-in-out"],
  },
  a = "align-items",
  j = "justify-content",
  align = [
    "center",
    "start",
    "end",
    "space-between",
    "space-around",
    "space-evenly",
  ];
const configs = [
  { ...shadow, Spread: [0, -40, 50], Mode: ["outside", "inset"] },
  shadow,
  {
    "Top left": [14, 0, 100],
    "Top right": [36, 0, 100],
    "Bottom right": [14, 0, 100],
    "Bottom left": [36, 0, 100],
  },
  {
    Color: "#ffffff",
    Opacity: [25, 0, 100],
    Blur: [12, 0, 50],
    Border: [1, 0, 5],
  },
  {
    Surface: bg,
    Distance: [10, 1, 35],
    Blur: [20, 0, 75],
    Mode: ["raised", "inset"],
  },
  {
    X: [12, -100, 100],
    Y: [0, -100, 100],
    Rotate: [18, -180, 180],
    Skew: [0, -60, 60],
    Scale: [1, 0.2, 2, 0.05],
  },
  {
    Blur: [1, 0, 12, 0.1],
    Contrast: [130, 0, 300],
    Grayscale: [25, 0, 100],
    Hue: [40, 0, 360],
    Saturation: [100, 0, 300],
  },
  {
    Columns: [3, 1, 6],
    Gap: [10, 0, 40],
    Rows: [60, 20, 100],
    Count: [6, 1, 15],
  },
  {
    Direction: ["row", "column", "row-reverse", "column-reverse"],
    Justify: align,
    Align: ["center", "start", "end", "stretch"],
    Wrap: ["wrap", "nowrap"],
    Gap: [8, 0, 40],
    Count: [5, 1, 12],
  },
  { Source: svg },
  {
    Shape: ["triangle", "circle", "diamond", "cut corners"],
    Inset: [12, 0, 45],
  },
  {
    X1: [0.25, 0, 1, 0.01],
    Y1: [0.1, -1, 2, 0.01],
    X2: [0.25, 0, 1, 0.01],
    Y2: [1, -1, 2, 0.01],
  },
  {
    ...duration,
    Rotation: [90, -360, 360],
    Scale: [1.25, 0.2, 2, 0.05],
    Lift: [20, -90, 90],
  },
  { ...duration, Color: c, Lift: [16, -60, 60] },
  ...[
    "<div><b>Hello</b><i>world</i></div>",
    "body{color:red;margin:0}",
    "function square(x){return x*x}",
    '{"motion":[1,2,3]}',
    ".box { color: #ffffff; padding: 0px; }",
    "function sum(a, b) { return a + b; }",
  ].map((Source) => ({ Source })),
  ...Array.from({ length: 2 }, () => ({
    Mode: ["Encode", "Decode"],
    Source: "Hello WebTools!",
  })),
  { Width: [390, 280, 1600], Height: [480, 240, 950], Source: sample },
  { Base: [16, 8, 40], Ratio: [1.25, 1.05, 1.6, 0.01], Steps: [5, 2, 8] },
  {
    Value: [24, -500, 1500, 0.25],
    From: ["px", "rem", "em", "vw", "vh", "%"],
    To: ["rem", "px", "em", "vw", "vh", "%"],
    Root: [16, 1, 64],
    Parent: [16, 1, 100],
    Width: [1280, 280, 2560],
    Height: [800, 240, 1800],
    Reference: [320, 1, 1600],
  },
  { Source: "brand: #6247ed\nspace: 16px\nradius: 18px" },
  {
    First: c,
    Second: "#f18fbc",
    Angle: [145, 0, 360],
    Mode: ["linear", "radial", "conic"],
  },
  {
    Ink: c,
    Paper: "#f0ecff",
    Size: [18, 6, 80],
    Line: [2, 1, 10],
    Pattern: ["dots", "grid", "diagonal"],
  },
  {
    Label: "Launch",
    Fill: c,
    Text: "#ffffff",
    Radius: [18, 0, 60],
    Padding: [14, 4, 32],
    Font: [16, 10, 32],
  },
];
function input([k, v]) {
  let el = Array.isArray(v)
    ? typeof v[0] === "number"
      ? `<input type="range" value="${v[0]}" min="${v[1]}" max="${
          v[2]
        }" step="${v[3] || 1}">`
      : select(k, v)
    : k === "Source"
    ? '<textarea spellcheck="false">' + esc(v) + "</textarea>"
    : '<input type="' +
      (v.startsWith("#") ? "color" : "text") +
      '" value="' +
      esc(v) +
      '">';
  return `<label data-k="${k}" ${
    k === "Source" ? 'style="grid-column:1/-1"' : ""
  }><span>${k} <output></output></span>${el}</label>`;
}
const alpha = (hex, n) =>
  hex +
  Math.round(n * 2.55)
    .toString(16)
    .padStart(2, "0");
export default function mount({ id }) {
  if (!id || !configs[+id]) {
    main.innerHTML =
      heading(
        "Developer tools",
        "Generate CSS, preview layouts and transform source code locally."
      ) +
      '<div class="toolgrid">' +
      tools
        .map((n, i) => '<a href="#tools/' + i + '">' + n + " ↗</a>")
        .join("") +
      "</div>";
    return;
  }
  const i = +id,
    isText = i >= 14 && i <= 21;
  let current = "",
    serial = 0,
    ext = isText ? "txt" : i === 9 ? "svg" : i === 22 ? "html" : "css";
  main.innerHTML =
    '<a href="#tools">← Developer tools</a><br><br>' +
    heading(
      tools[i],
      i === 13
        ? "Hover or focus the sample to preview the transition."
        : i === 25
        ? "One name and value per line. The sample uses brand, radius and space."
        : "Edit the inputs to update the output."
    ) +
    `<div class="split"><section class="panel"><div class="fields">${Object.entries(
      configs[i]
    )
      .map(input)
      .join(
        ""
      )}</div><button id="reset">Reset</button></section><section><div id="live" class="canvas" ${
      isText ? "hidden" : ""
    }></div><div class="toolbar"><button class="primary" id="copy">Copy</button><button id="download">Download</button></div><pre aria-live="polite"></pre></section></div>`;
  const out = $("pre"),
    host = $("#live");
  $("#copy").onclick = () => copy(current);
  $("#download").onclick = () => download("webtools." + ext, current);
  $("#reset").onclick = () => mount({ id });
  async function run() {
    const rev = ++serial;
    if (!out.isConnected) return;
    const v = {};
    for (const l of all("label[data-k]")) {
      let e = $("input,select,textarea", l),
        range = e.type === "range";
      v[l.dataset.k] = range ? +e.value : e.value;
      $("output", l).textContent = range ? e.value : "";
    }
    const {
      X,
      Y,
      Color,
      Opacity,
      Blur,
      Source,
      Mode,
      Distance,
      Surface,
      Size,
      Ink,
      Line,
      Angle,
      First,
      Second,
      Lift,
      Rotation,
      Scale,
      Inset,
    } = v;
    let html = '<div class="sample" tabindex="0">WebTools</div>',
      body = "",
      css = "",
      result,
      extra = "",
      inner = "",
      prefix = "",
      suffix = "";
    let ease = v.Seconds + "s " + v.Ease;
    let look =
      ".sample{background:white;color:#221a38;font:700 21px system-ui;padding:35px;border-radius:14px}";
    try {
      switch (i) {
        case 0:
        case 1:
          css =
            (i ? "text" : "box") +
            "-shadow: " +
            (Mode === "inset" ? "inset " : "") +
            X +
            "px " +
            Y +
            "px " +
            Blur +
            "px " +
            (i ? "" : v.Spread + "px ") +
            alpha(Color, Opacity) +
            ";";
          if (i) look = ".sample{font:bold 42px system-ui}";
          break;
        case 2:
          css = "border-radius: " + Object.values(v).join("px ") + "px;";
          look = ".sample{background:#6247ed;padding:60px;color:white}";
          break;
        case 3:
          body =
            "background:radial-gradient(circle at 40% 40%,#ff8455 20%,transparent 21%),linear-gradient(45deg,#6729e5,#ffbdec)";
          css = `background:${alpha(
            Color,
            Opacity
          )};backdrop-filter:blur(${Blur}px);border:${
            v.Border
          }px solid #ffffff77;border-radius:16px;`;
          break;
        case 4:
          body = "background:" + Surface;
          inner = Mode === "inset" ? "inset " : "";
          css = `background:${Surface};box-shadow:${inner}${Distance}px ${Distance}px ${Blur}px #17173433,${inner}-${Distance}px -${Distance}px ${Blur}px #fff9;`;
          break;
        case 5:
          css = `transform:translate(${X}px,${Y}px) rotate(${v.Rotate}deg) skewX(${v.Skew}deg) scale(${Scale});`;
          break;
        case 6:
          css = `filter:blur(${Blur}px) contrast(${v.Contrast}%) grayscale(${v.Grayscale}%) hue-rotate(${v.Hue}deg) saturate(${v.Saturation}%);`;
          look += ".sample{background:linear-gradient(45deg,#8b55ee,#ffd344)}";
          break;
        case 7:
        case 8:
          html =
            '<div class="sample">' +
            Array.from(
              { length: v.Count },
              (_, n) => "<b>" + (n + 1) + "</b>"
            ).join("") +
            "</div>";
          look =
            ".sample{width:90%;height:290px}.sample b{background:#724bf2;color:white;border-radius:8px;padding:12px;display:grid;place-items:center}";
          css =
            (i === 7
              ? `display:grid;grid-template-columns:repeat(${v.Columns},1fr);grid-auto-rows:${v.Rows}px;`
              : `display:flex;flex-direction:${v.Direction};flex-wrap:${v.Wrap};${a}:${v.Align};${j}:${v.Justify};`) +
            "gap:" +
            v.Gap +
            "px;";
          break;
        case 9: {
          let doc = new DOMParser().parseFromString(Source, "image/svg+xml");
          if (
            doc.querySelector("parsererror") ||
            doc.documentElement.localName !== "svg"
          )
            throw Error("Invalid SVG markup");
          html = result = Source;
          break;
        }
        case 10:
          look =
            ".sample{background:#6547df;width:165px;height:165px;color:white;display:grid;place-items:center}";
          css =
            "clip-path:" +
            {
              triangle: `polygon(50% ${Inset}%,100% 100%,0 100%)`,
              circle: `circle(${50 - Inset}%)`,
              diamond: `polygon(50% ${Inset}%,100% 50%,50% 100%,0 50%)`,
              "cut corners": `polygon(${Inset}% 0,100% 0,100% ${100 - Inset}%,${
                100 - Inset
              }% 100%,0 100%,0 ${Inset}%)`,
            }[v.Shape] +
            ";";
          break;
        case 11:
          ease = "1.6s cubic-bezier(" + Object.values(v).join(",") + ")";
        case 12:
          css = `animation:move ${ease} infinite alternate;`;
          suffix = `@keyframes move{to{transform:translate(${
            i === 11 ? 80 : 0
          }px,${-(Lift || 0)}px) rotate(${Rotation || 0}deg) scale(${
            Scale || 1
          })}}`;
          break;
        case 13:
          css = "transition:transform " + ease + ", background " + ease + ";";
          suffix = `.sample:is(:hover,:focus){background:${Color};transform:translateY(-${Lift}px)}`;
          break;
        case 14:
        case 15:
        case 16:
          result = (await import("./format.js")).format(
            Source,
            ["html", "css", "js"][i - 14]
          );
          break;
        case 17:
          result = JSON.stringify(JSON.parse(Source), null, 2);
          break;
        case 18:
          result = (await import("csso")).minify(Source).css;
          break;
        case 19:
          result = (await import("terser")).minify;
          result = (await result(Source)).code;
          break;
        case 20:
          result =
            Mode === "Encode"
              ? btoa(
                  Array.from(new TextEncoder().encode(Source), (n) =>
                    String.fromCharCode(n)
                  ).join("")
                )
              : new TextDecoder("utf8", { fatal: true }).decode(
                  Uint8Array.from(atob(Source), (ch) => ch.charCodeAt(0))
                );
          break;
        case 21:
          result =
            Mode === "Encode"
              ? encodeURIComponent(Source)
              : decodeURIComponent(Source);
          break;
        case 22:
          html = result = Source;
          look = "";
          break;
        case 23:
          html = "";
          result = "";
          for (let n = 0; n < v.Steps; n++) {
            result += `.step-${n}{font-size:${(v.Base * v.Ratio ** n).toFixed(
              2
            )}px}\n`;
            html += `<div class="step-${n}">Step ${n}</div>`;
          }
          body = "flex-direction:column";
          extra = result;
          break;
        case 24: {
          const units = {
            px: 1,
            em: v.Parent,
            rem: v.Root,
            vw: v.Width / 100,
            vh: v.Height / 100,
            "%": v.Reference / 100,
          };
          let px = v.Value * units[v.From];
          result = +(px / units[v.To]).toFixed(6) + v.To;
          html =
            "<b>" +
            result +
            '<hr style="border:3px solid #8155ef;width:' +
            Math.abs(px) +
            'px"></b>';
          ext = "txt";
          break;
        }
        case 25:
          result = ":root{\n";
          for (let line of Source.split("\n").filter(Boolean)) {
            let m = line.match(/^([\w-]+):\s*(.+)$/);
            if (!m) throw Error("Expected name: value");
            result +=
              "  --" +
              m[1].replace(/^--/, "") +
              ": " +
              m[2].replace(/;$/, "") +
              ";\n";
          }
          result += "}";
          extra = result;
          css =
            "background:var(--brand);padding:var(--space);border-radius:var(--radius);color:white";
          break;
        case 26:
          css = `background:${Mode}-gradient(${
            Mode === "radial"
              ? "circle"
              : (Mode === "conic" ? "from " : "") + Angle + "deg"
          },${First},${Second});`;
          break;
        case 27: {
          const line = (deg) =>
            `linear-gradient(${deg}deg,${Ink} ${Line}px,transparent ${Line}px)`;
          css = `background-color:${v.Paper};background-image:${
            v.Pattern === "dots"
              ? `radial-gradient(${Ink} ${Line}px,transparent ${Line}px)`
              : v.Pattern === "grid"
              ? line(0) + "," + line(90)
              : "repeating-linear-gradient(45deg," +
                Ink +
                " 0 " +
                Line +
                "px,transparent " +
                Line +
                "px " +
                Size +
                "px)"
          };background-size:${
            v.Pattern === "diagonal" ? "auto" : Size + "px " + Size + "px"
          };`;
          break;
        }
        case 28:
          html = '<button class="sample">' + esc(v.Label) + "</button>";
          css = `border:none;cursor:pointer;font:600 ${
            v.Font
          }px system-ui;border-radius:${v.Radius}px;padding:${v.Padding}px ${
            v.Padding * 2
          }px;color:${v.Text};background:${v.Fill};`;
          break;
      }
      if (i === 26 || i === 27) {
        look = ".sample{width:100vw;height:100vh;font-size:0}";
      }
      const rules = prefix + ".sample{" + css + "}\n" + suffix;
      if (serial !== rev || !host.isConnected) return;
      out.textContent = current = result ?? rules;
      if (!isText) {
        preview(host, {
          html,
          css:
            i === 22
              ? ""
              : base + "body{" + body + "}" + look + extra + rules + reduce,
          js: "",
        });
        if (i === 22) {
          host.style.display = "block";
          host.style.overflow = "auto";
          $(
            "iframe",
            host
          ).style.cssText = `max-width:none;width:${v.Width}px;height:${v.Height}px`;
        }
      }
      $("#copy").disabled = $("#download").disabled = false;
    } catch (err) {
      if (serial === rev && out.isConnected) {
        out.textContent = err.message;
        host.replaceChildren();
        $("#copy").disabled = $("#download").disabled = true;
      }
    }
  }
  main.oninput = debounce(run, 130);
  run();
}
