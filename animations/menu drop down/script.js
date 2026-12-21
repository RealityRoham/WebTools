// Menu dropdown: the library card's own script, from library.html.
(function () {
  function findCard(el) { return el.closest("[data-proto-card]"); }

  function readMs(name, fallback) {
    var raw = getComputedStyle(document.documentElement)
      .getPropertyValue(name).trim();
    if (!raw) return fallback;
    if (raw.slice(-2) === "ms") return parseFloat(raw);
    if (raw.slice(-1) === "s")  return parseFloat(raw) * 1000;
    var n = parseFloat(raw);
    return isNaN(n) ? fallback : n;
  }

  document.addEventListener("click", function (e) {
    var animateBtn = e.target.closest("button[data-proto]");
    if (animateBtn) {
      var proto = animateBtn.getAttribute("data-proto");
      var card = findCard(animateBtn);
      if (!card) return;
      switch (proto) {
        case "2": {
          var dd = card.querySelector("[data-proto-dropdown]");
          if (dd.classList.contains("is-open")) {
            dd.classList.remove("is-open");
            dd.classList.add("is-closing");
            window.setTimeout(function () {
              dd.classList.remove("is-closing");
            }, readMs("--p2-close-dur", 150));
          } else {
            dd.classList.remove("is-closing");
            dd.classList.add("is-open");
          }
          break;
        }
      }
      return;
    }
  });
})();
