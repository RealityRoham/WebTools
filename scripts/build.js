import fs from "node:fs";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
execFileSync("python3", ["scripts/catalog.py"]);
fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist");
const files = {
  "@babel/standalone/babel.min.js": "babel.js",
  "react/umd/react.production.min.js": "react.js",
  "react-dom/umd/react-dom.production.min.js": "dom.js",
  "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2":
    "inter.woff2",
};
for (const [a, b] of Object.entries(files))
  fs.copyFileSync("node_modules/" + a, "dist/" + b);
const names =
  "layers layout-grid list search heart palette code-xml box sliders-horizontal sparkles arrow-up-right arrow-left rotate-ccw sun moon monitor menu x copy check download pause play maximize wrench info chevron-down clock-3 expand bookmark command plus share-2".split(
    " "
  );
let icons = {};
for (const k of names)
  icons[k] = (
    await import("../node_modules/lucide/dist/esm/icons/" + k + ".mjs")
  ).default
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs)
          .map(([a, b]) => a + '="' + b + '"')
          .join(" ")}/>`
    )
    .join("");
fs.writeFileSync("assets/icons.js", "export default " + JSON.stringify(icons));
await build({
  entryPoints: ["assets/main.js"],
  bundle: true,
  format: "esm",
  splitting: true,
  outdir: "dist",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  metafile: true,
}).then((r) => {
  let packages = new Set(
    Object.keys(r.metafile.inputs)
      .filter((p) => p.startsWith("node_modules/"))
      .map((p) =>
        p
          .split("/")
          .slice(1, p.startsWith("node_modules/@") ? 3 : 2)
          .join("/")
      )
  );
  let notices = "";
  for (const p of new Set([
    ...packages,
    ...Object.keys(JSON.parse(fs.readFileSync("package.json")).dependencies),
  ])) {
    let dir = "node_modules/" + p + "/",
      meta = JSON.parse(fs.readFileSync(dir + "package.json")),
      license = fs.readdirSync(dir).find((f) => /^licen[cs]e/i.test(f));
    notices +=
      "\n\n## " +
      p +
      " " +
      meta.version +
      " (" +
      meta.license +
      ")\n\n" +
      (license
        ? fs.readFileSync(dir + license, "utf8")
        : "See package license");
  }
  fs.writeFileSync("docs/LICENSES.md", notices);
});
