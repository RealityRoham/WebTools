import fs from "node:fs";
import assert from "node:assert/strict";
const rows = JSON.parse(fs.readFileSync("data/motion.json"));
assert(rows.length >= 200);
for (let k of ["name", "id", "css"])
  assert.equal(new Set(rows.map((r) => r[k])).size, rows.length);
for (let row of rows) {
  assert(/^[a-z0-9-]+$/.test(row.id));
  assert(row.html && row.desc && row.cat && row.tags.length);
}
assert.equal(rows.filter((x) => x.author === "Supplied collection").length, 13);
for (let f of [
  "dist/main.js",
  "dist/babel.js",
  "assets/runner.js",
  "dist/main.css",
])
  assert(fs.statSync(f).size > 0);
console.log(rows.length + " catalog entries validated");
