import {
  converter,
  formatHex,
  formatHex8,
  formatRgb,
  formatHsl,
  formatCss,
  wcagContrast,
  parse,
  interpolate,
} from "culori";
import {
  $,
  main,
  select,
  heading,
  get,
  save,
  download,
  copy,
  toast,
} from "./common.js";
const hsl = converter("hsl"),
  ok = converter("oklch");
export default function colors() {
  main.innerHTML =
    heading(
      "Color studio",
      "Build a palette, check contrast and export design tokens."
    ) +
    `<div class="split"><section><div class="panel">
<div class="fields"><label>Base<input type="color" id="base" value="#6040ed"></label><label>HEX / RGB / HSL / OKLCH<input id="hex" value="#6040ed"></label>
<label>Alpha<input type="range" id="alpha" value="100"></label><label>Text<input type="color" id="text" value="#ffffff"></label></div>
<div class="toolbar"><button id="random">Randomize</button><button id="star">Save color</button></div><div id="formats"></div><h2>Contrast on white canvas</h2><div id="sample" class="panel"></div><p id="ratio"></p></div>
<h2>Saved colors</h2><div id="favorites" class="swatches"></div></section>
<section><div class="fields"><label>Harmony${select("harmony", [
      "Analogous",
      "Triadic",
      "Complementary",
      "Monochrome",
    ])}</label><label>Gradient${select("gradient", [
      "Linear",
      "Radial",
      "Mesh",
    ])}</label><label>Angle<input type="range" id="angle" max="360" value="135"></label></div>
<div id="paint" class="panel" style="height:168px"></div><div id="paletteColors" class="swatches"></div><h2>Shades & tints</h2><div id="shades" class="swatches"></div>
<div class="toolbar">${select("type", [
      "CSS",
      "JSON",
      "Tailwind",
    ])}<button id="copy">Copy</button><button id="download">Download</button></div><pre></pre></section></div>`;
  let fav = get("favColors", []).filter((v) => /^#[0-9a-f]{6}$/i.test(v)),
    result;
  const swatches = (arr) =>
    arr
      .map(
        (v) =>
          `<button data-color="${v}" style="background:${v};color:${
            wcagContrast(v, "white") > 4.5 ? "white" : "black"
          }">${v}</button>`
      )
      .join("");
  function update(e) {
    let hex = $("#hex"),
      base = $("#base"),
      alpha = $("#alpha");
    if (e?.target === hex) {
      let value = parse(hex.value.trim());
      if (!value) {
        hex.setAttribute("aria-invalid", "true");
        hex.style.borderColor = "red";
        return;
      }
      base.value = formatHex(value);
      alpha.value = (value.alpha ?? 1) * 100;
    } else hex.value = base.value;
    hex.removeAttribute("aria-invalid");
    hex.style.borderColor = "";
    let v = base.value,
      rgb = converter("rgb")(v),
      opacity = alpha.value / 100,
      color = { ...rgb, alpha: opacity };
    let h = hsl(v),
      scheme = $("#harmony").value;
    const mix = (t) =>
      formatHex(interpolate(["black", v, "white"], "oklab")(t));
    let list = {
      Analogous: [0, 30, 60, -60, -30],
      Triadic: [0, 120, 240],
      Complementary: [0, 180],
      Monochrome: [0, 0, 0, 0, 0],
    }[scheme].map((n, i) =>
      scheme === "Monochrome"
        ? mix(0.15 + i * 0.175)
        : formatHex({ ...h, h: (h.h || 0) + n })
    );
    let [a, b, c = a] = list,
      angle = +$("#angle").value;
    let gradient = {
      Linear: "linear-gradient(" + angle + "deg," + list.join(",") + ")",
      Radial:
        "radial-gradient(at " + angle / 3.6 + "% 50%," + list.join(",") + ")",
      Mesh: `radial-gradient(at ${
        angle / 3.6
      }% 10%,${a},transparent 65%),radial-gradient(at 90% 80%,${b},transparent 65%),radial-gradient(at 10% 90%,${c},transparent 58%),#eee`,
    }[$("#gradient").value];
    $("#paint").style.background = gradient;
    $("#formats").innerHTML = [
      formatHex8(color),
      formatRgb(rgb),
      formatRgb(color),
      formatHsl(h),
      formatHsl(color),
      formatCss(ok(color)).replace(/\d+\.\d+/g, (v) =>
        String(+Number(v).toFixed(4))
      ),
    ]
      .filter((v, i, a) => a.indexOf(v) === i)
      .map(
        (n) =>
          '<button style="margin:5px 0;overflow-wrap:anywhere" data-copy="' +
          n +
          '">' +
          n +
          "</button>"
      )
      .join("");
    $("#paletteColors").innerHTML = swatches(list);
    $("#shades").innerHTML = swatches(
      Array.from({ length: 9 }, (_, i) => mix((i + 1) / 10))
    );
    $("#favorites").innerHTML =
      swatches(fav) || "Save a base color to reuse it here.";
    $("#star").textContent = fav.includes(v) ? "Unsave" : "Save color";
    let fg = $("#text").value,
      mixed = interpolate(["white", v], "rgb")(opacity),
      ratio = wcagContrast(fg, mixed);
    $("#sample").style.background = formatHex(mixed);
    $("#sample").style.color = fg;
    $("#sample").innerHTML =
      "<h2>Design. Animate. Build.</h2>WebTools by RohaM";
    $("#ratio").textContent =
      ratio.toFixed(2) +
      ":1 · Normal " +
      (ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "fails AA") +
      " · Large " +
      (ratio >= 4.5 ? "AAA" : ratio >= 3 ? "AA" : "fails AA");
    const tokens = Object.fromEntries(
      list.map((n, i) => ["tone-" + (i + 1), n])
    );
    tokens.base = formatHex8(color);
    tokens.text = fg;
    result = {
      CSS:
        ":root {\n" +
        Object.entries({ ...tokens, gradient })
          .map(([k, v]) => "  --" + k + ": " + v + ";")
          .join("\n") +
        "\n}",
      JSON: JSON.stringify({ colors: tokens, gradient }, null, 2),
      Tailwind:
        "export default " +
        JSON.stringify(
          {
            theme: {
              extend: { colors: tokens, backgroundImage: { studio: gradient } },
            },
          },
          null,
          2
        ),
    }[$("#type").value];
    $("pre").textContent = result;
  }
  main.oninput = update;
  main.onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.copy) return copy(b.dataset.copy);
    if (b.id === "copy") return copy(result);
    if (b.id === "download")
      return download(
        "palette." +
          { CSS: "css", JSON: "json", Tailwind: "mjs" }[$("#type").value],
        result
      );
    if (b.dataset.color) {
      copy(b.dataset.color);
      $("#base").value = b.dataset.color;
    }
    if (b.id === "random")
      $("#base").value =
        "#" +
        Math.floor(Math.random() * 16777216)
          .toString(16)
          .padStart(6, "0");
    if (b.id === "star") {
      let v = $("#base").value;
      fav = fav.includes(v) ? fav.filter((x) => x !== v) : [v, ...fav];
      save("favColors", fav);
      toast("Saved colors updated");
    }
    update();
  };
  update();
}
