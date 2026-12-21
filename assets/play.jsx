import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  main,
  preview,
  source,
  copy,
  download,
  save,
  get,
  toast,
  colors,
} from "./common.js";
const controls = {
  duration: [1500, 100, 6000, 50],
  delay: [0, 0, 2000, 50],
  iterations: [0, 0, 20, 1],
  speed: [1, 0.1, 4, 0.1],
  perspective: [600, 100, 1600, 10],
  stagger: [0, 0, 500, 10],
  spring: [0, 0, 2, 0.1],
  damping: [5, 1, 12, 1],
};
const fields = {
  offset: [50, 1, 99, 1],
  x: [0, -150, 150, 1],
  y: [-16, -140, 140, 1],
  rotation: [8, -360, 360, 1],
  scale: [1.1, 0.1, 3, 0.05],
  opacity: [1, 0, 1, 0.05],
  blur: [0, 0, 15, 0.5],
  tilt: [0, -80, 80, 1],
};
const defaults = (o) =>
  Object.fromEntries(Object.entries(o).map(([k, a]) => [k, a[0]]));
const init = {
  ...defaults(controls),
  frames: [defaults(fields)],
  direction: "alternate",
  origin: "center",
  curve: [0.25, 0.1, 0.25, 1],
  background: "#eee9ff",
  color: "#7244ed",
};
function read(x) {
  let s = { ...init, background: colors[x.bg] };
  try {
    let obj = JSON.parse(decodeURIComponent(location.hash.split("?p=")[1]));
    if (
      !Array.isArray(obj.frames) ||
      !obj.frames.length ||
      obj.frames.length > 12 ||
      !Array.isArray(obj.curve) ||
      obj.curve.length !== 4 ||
      !obj.curve.every(Number.isFinite)
    )
      return s;
    if (![obj.color, obj.background].every((v) => /^#[\da-f]{6}$/i.test(v)))
      return s;
    if (
      !["normal", "alternate", "reverse", "alternate-reverse"].includes(
        obj.direction
      ) ||
      !["center", "top left", "bottom right", "left", "top"].includes(
        obj.origin
      )
    )
      return s;
    const clean = (o, k) =>
      Object.fromEntries(
        Object.entries(k).map(([n, [v, a, b]]) => [
          n,
          Number.isFinite(o[n]) ? Math.max(a, Math.min(b, o[n])) : v,
        ])
      );
    return {
      ...s,
      ...clean(obj, controls),
      frames: obj.frames.map((f) => clean(f, fields)),
      direction: obj.direction,
      origin: obj.origin,
      curve: obj.curve,
      background: obj.background,
      color: obj.color,
    };
  } catch {
    return s;
  }
}
function generate(x, s) {
  const raw = source(x);
  const curve = s.spring
    ? "linear(" +
      Array.from({ length: 41 }, (_, i) => {
        let t = i / 40;
        return i === 40
          ? 1
          : +(
              1 -
              Math.exp(-s.damping * t) * Math.cos((5 + s.spring * 9) * t)
            ).toFixed(4);
      }).join(",") +
      ")"
    : "cubic-bezier(" + s.curve.join(",") + ")";
  const frames = s.frames.map(
    (f) =>
      `${f.offset}%{transform:perspective(${s.perspective}px) translate(${f.x}px,${f.y}px) rotate(${f.rotation}deg) rotateY(${f.tilt}deg) scale(${f.scale});opacity:${f.opacity};filter:blur(${f.blur}px)}`
  );
  const n = s.stagger ? 3 : 1;
  return {
    html: Array.from(
      { length: n },
      (_, i) => `<div class="wt-motion" style="--index:${i}">${raw.html}</div>`
    ).join("\n"),
    css:
      raw.css +
      `
body{background:${s.background};color:${s.color}}
.wt-motion{display:flex;position:relative;align-items:center;justify-content:center;width:${
        n === 1 ? 100 : 30
      }%;min-height:140px;scale:${n === 1 ? 1 : 0.57};transform-origin:${
        s.origin
      };animation:wt_custom ${Math.round(
        s.duration / s.speed
      )}ms ${curve} calc(${s.delay}ms + var(--index) * ${s.stagger}ms) ${
        s.iterations || "infinite"
      } ${s.direction} both}
.wt-motion:after{content:"";position:absolute;bottom:0;width:24px;height:3px;border-radius:2px;background:${
        s.color
      }}
@keyframes wt_custom{0%,100%{transform:none;opacity:1;filter:blur(0)}${frames.join(
        "\n"
      )}}
`,
    js: raw.js,
  };
}
function Playground({ x, items }) {
  const [s, set] = useState(() => read(x)),
    [index, pick] = useState(0),
    [width, size] = useState("100%"),
    [time, seek] = useState(0),
    [paused, pause] = useState(false);
  const host = useRef(),
    channel = useRef(),
    f = s.frames[index],
    data = generate(x, s),
    preset = "preset:" + x.id;
  const update = (delta) => set({ ...s, ...delta });
  const run = () => {
    channel.current = preview(host.current, data);
    pause(false);
    seek(0);
  };
  useEffect(run, [s]);
  const ranges = (defs, obj, change) =>
    Object.entries(defs).map(([key, [, min, max, step]]) => (
      <label key={key}>
        {key} · {key === "iterations" && !obj[key] ? "∞" : obj[key]}
        <input
          type="range"
          {...{ min, max, step }}
          value={obj[key]}
          onChange={(e) => change({ [key]: +e.target.value })}
        />
      </label>
    ));
  const [a, b, c, d] = s.curve;
  return (
    <>
      <h1>Playground</h1>
      <p>
        Edit a motion layer around your sample. Stagger creates three copies for
        simple CSS examples.
      </p>
      <div className="split">
        <section>
          <select
            aria-label="Sample"
            value={x.id}
            onChange={(e) => (location.hash = "playground/" + e.target.value)}
          >
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
          <div className="toolbar">
            {["Desktop", "Tablet", "Mobile"].map((v, i) => (
              <button key={v} onClick={() => size(["100%", "76%", "360px"][i])}>
                {v}
              </button>
            ))}
          </div>
          <div
            ref={host}
            className="canvas"
            style={{ width, marginInline: "auto" }}
          />
          <div className="toolbar">
            <button
              onClick={() => {
                channel.current(paused ? "play" : "pause");
                pause(!paused);
              }}
            >
              {paused ? "Play" : "Pause"}
            </button>
            <button onClick={run}>Restart</button>
            <button
              onClick={() => {
                pick(0);
                set({ ...init, background: colors[x.bg] });
              }}
            >
              Reset
            </button>
          </div>
          <label>
            Scrub CSS cycle · {time}%
            <input
              type="range"
              value={time}
              onChange={(e) => {
                seek(+e.target.value);
                pause(true);
                channel.current(e.target.value / 100);
              }}
            />
          </label>
          <div className="toolbar">
            <button
              onClick={() => {
                save(preset, s);
                toast("Preset saved");
              }}
            >
              Save preset
            </button>
            <button
              onClick={() => {
                pick(0);
                set(get(preset, init));
              }}
            >
              Load preset
            </button>
            <button
              onClick={() =>
                copy(
                  location.href.split("?")[0] +
                    "?p=" +
                    encodeURIComponent(JSON.stringify(s))
                )
              }
            >
              Share
            </button>
          </div>
          <h2>Generated CSS</h2>
          <div className="toolbar">
            <button onClick={() => copy(data.css)}>Copy CSS</button>
            <button
              onClick={async () =>
                download(
                  x.id + ".html",
                  "<!doctype html><!-- " +
                    x.author +
                    " / " +
                    x.name +
                    " • " +
                    (
                      await fetch("docs/LICENSES.md").then((r) => r.text())
                    ).replaceAll("--", "- -") +
                    ' --><meta charset="utf-8"><style>' +
                    data.css +
                    "</style><body>" +
                    data.html +
                    "<script>" +
                    data.js +
                    "</script>"
                )
              }
            >
              Export HTML
            </button>
          </div>
          <pre>{data.css}</pre>
        </section>
        <section>
          <h2>Playback</h2>
          <div className="fields">
            {ranges(controls, s, update)}
            {Object.entries({
              direction: [
                "normal",
                "alternate",
                "reverse",
                "alternate-reverse",
              ],
              origin: ["center", "top left", "bottom right", "left", "top"],
            }).map(([k, v]) => (
              <label key={k}>
                {k}
                <select
                  value={s[k]}
                  onChange={(e) => update({ [k]: e.target.value })}
                >
                  {v.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            ))}
            {["background", "color"].map((k) => (
              <label key={k}>
                {k === "color" ? "Accent line" : k}
                <input
                  type="color"
                  value={s[k]}
                  onChange={(e) => update({ [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <h2>Keyframes</h2>
          <div className="toolbar">
            {s.frames.map((v, i) => (
              <button
                key={i}
                className={i === index ? "primary" : ""}
                onClick={() => pick(i)}
              >
                ◆ {v.offset}%
              </button>
            ))}
            <button
              disabled={s.frames.length >= 12}
              onClick={() => {
                pick(s.frames.length);
                update({
                  frames: [
                    ...s.frames,
                    { ...f, offset: ((f.offset + 24) % 99) + 1 },
                  ],
                });
              }}
            >
              + Add
            </button>
            <button
              disabled={s.frames.length === 1}
              onClick={() => {
                pick(0);
                update({ frames: s.frames.filter((_, i) => i !== index) });
              }}
            >
              Remove
            </button>
          </div>
          <div className="fields">
            {ranges(fields, f, (v) =>
              update({
                frames: s.frames.map((m, i) =>
                  i === index ? { ...m, ...v } : m
                ),
              })
            )}
          </div>
          <h2>Bézier · {s.curve.join(", ")}</h2>
          <p>Drag either handle. Editing the curve disables spring easing.</p>
          <svg
            className="curve"
            viewBox="-10 -40 120 180"
            onPointerDown={(e) => {
              if (e.target.tagName === "circle")
                e.target.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!e.buttons || e.target.tagName !== "circle") return;
              let p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
                  e.currentTarget.getScreenCTM().inverse()
                ),
                v = [...s.curve];
              v.splice(
                +e.target.dataset.i,
                2,
                Math.min(1, Math.max(0, Math.round(p.x) / 100)),
                Math.max(-0.35, Math.min(1.35, 1 - Math.round(p.y) / 100))
              );
              update({ curve: v, spring: 0 });
            }}
          >
            <path
              d={`M0 100 C${a * 100} ${100 - b * 100} ${c * 100} ${
                100 - d * 100
              } 100 0`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            {[0, 2].map((i) => (
              <circle
                key={i}
                data-i={i}
                cx={100 * s.curve[i]}
                cy={100 - 100 * s.curve[i + 1]}
                fill="#ff5c30"
                r="5"
              />
            ))}
          </svg>
          <div className="fields">
            {s.curve.map((v, i) => (
              <label key={i}>
                {["x1", "y1", "x2", "y2"][i]}
                <input
                  type="range"
                  min={i % 2 ? -0.35 : 0}
                  max={i % 2 ? 1.35 : 1}
                  step=".01"
                  value={v}
                  onChange={(e) =>
                    update({
                      curve: s.curve.map((n, j) =>
                        i === j ? +e.target.value : n
                      ),
                      spring: 0,
                    })
                  }
                />
              </label>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
export default function mount(props) {
  main.innerHTML = "";
  let root = createRoot(main);
  root.render(<Playground {...props} />);
  return () => root.unmount();
}
