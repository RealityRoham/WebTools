// Skeleton loader and reveal: the library card's own script, from library.html.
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
        case "14": {
          var p14Card = card.querySelector("[data-proto-skeleton]");
          if (p14Card && p14Card._p14Replay) p14Card._p14Replay();
          break;
        }
      }
      return;
    }
  });

  (function initP14() {
    var cards = document.querySelectorAll("[data-proto-skeleton]");
    if (!cards.length) return;
    cards.forEach(function (p14Card) {
      var resetTimer = null;
      function replay() {
        if (resetTimer) {
          window.clearTimeout(resetTimer);
          resetTimer = null;
        }
        var skeleton = p14Card.querySelector(".p14-skeleton");
        if (!skeleton) return;
        // Snap back to the pre-reveal state without animating.
        p14Card.classList.add("is-resetting");
        p14Card.classList.remove("is-revealed");
        skeleton.classList.remove("is-pulsing");
        // eslint-disable-next-line no-unused-expressions
        skeleton.offsetWidth;
        p14Card.classList.remove("is-resetting");
        skeleton.classList.add("is-pulsing");
        var dur   = readMs("--p14-pulse-dur", 1000);
        var count = parseFloat(
          getComputedStyle(document.documentElement)
            .getPropertyValue("--p14-pulse-count")
        ) || 1;
        var total = dur * count;
        resetTimer = window.setTimeout(function () {
          resetTimer = null;
          p14Card.classList.add("is-revealed");
        }, total);
      }
      p14Card._p14Replay = replay;
    });
  })();
})();
