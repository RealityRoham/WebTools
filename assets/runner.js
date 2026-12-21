if (self.origin === "null" && parent !== window)
  addEventListener(
    "message",
    async (e) => {
      if (e.source !== parent || !e.ports[0]) return;
      const port = e.ports[0],
        { html, css, js, jsx, theme } = e.data;
      let count = 0;
      const log = (...args) => {
        if (count++ < 100)
          port.postMessage(
            args
              .map((x) => {
                try {
                  return typeof x === "object" ? JSON.stringify(x) : String(x);
                } catch {
                  return String(x);
                }
              })
              .join(" ")
              .slice(0, 3000)
          );
      };
      for (const k of ["log", "warn", "error", "info"]) console[k] = log;
      onerror = (msg, url, line) => log(msg, "line", line);
      onunhandledrejection = (event) => log(String(event.reason));
      port.onmessage = ({ data }) => {
        for (const a of document.getAnimations()) {
          if (data === "pause") a.pause();
          if (data === "play") a.play();
          if (typeof data === "number") {
            a.pause();
            a.currentTime =
              a.effect.getTiming().delay + data * a.effect.getTiming().duration;
          }
        }
      };
      document.documentElement.dataset.theme = theme;
      document.head.appendChild(document.createElement("style")).textContent =
        css;
      try {
        if (jsx != null) {
          for (const f of ["react", "dom", "babel"])
            await new Promise((resolve, reject) => {
              let s = document.createElement("script");
              s.src = "../dist/" + f + ".js";
              s.onload = resolve;
              s.onerror = () => reject(Error("Failed to load " + f));
              document.head.append(s);
            });
          const code = Babel.transform(
            jsx +
              '\nReactDOM.createRoot(document.getElementById("root")).render(<App/>);',
            {
              filename: "preview.tsx",
              presets: ["typescript", ["react", { runtime: "classic" }]],
            }
          ).code;
          document.body.innerHTML = '<div id="root"></div>';
          new Function("React", "ReactDOM", code)(React, ReactDOM);
        } else {
          document.body.innerHTML = html;
          if (js) new Function(js)();
        }
      } catch (err) {
        log(err.message);
      }
    },
    { once: true }
  );
