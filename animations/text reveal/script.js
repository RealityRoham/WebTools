// Texts reveal: the library card's own script, from library.html.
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
        case "18": {
          var p18Text = card.querySelector("[data-proto-stagger]");
          if (!p18Text) break;
          if (p18Text.classList.contains("is-shown")) {
            // Already shown → fade out in place (no Y return).
            p18Text.classList.add("is-hiding");
            p18Text.classList.remove("is-shown");
            if (p18Text._hideT) window.clearTimeout(p18Text._hideT);
            p18Text._hideT = window.setTimeout(function () {
              p18Text.classList.remove("is-hiding");
            }, 200);
            break;
          }
          p18Text.classList.remove("is-hiding");
          if (p18Text._hideT) window.clearTimeout(p18Text._hideT);
          p18Text.classList.remove("is-shown");
          // eslint-disable-next-line no-unused-expressions
          p18Text.offsetHeight;
          p18Text.classList.add("is-shown");
          break;
        }
      }
      return;
    }
  });
})();
