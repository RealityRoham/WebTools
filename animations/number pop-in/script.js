// Number pop-in: the library card's own script, from library.html.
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

  /* ── Prototype 9: Number pop-in ────────────────────────────
     Changed digits get a slot holding the old digit (leaves upward)
     and the new one (rises just after it, springs into place). The
     leading characters both numbers share stay still; the last two
     characters ride --p9-stagger behind. */
  function p9Set(el, str) {
    var prev = el.getAttribute("data-value");
    if (prev === null) {
      prev = Array.prototype.map.call(el.children, function (c) { return c.textContent; }).join("");
    }
    var same = 0;
    while (same < prev.length && same < str.length && prev[same] === str[same]) same++;
    el.setAttribute("data-value", str);
    el.classList.remove("is-animating");
    el.textContent = "";
    str.split("").forEach(function (ch, i) {
      var fresh = document.createElement("span");
      fresh.className = "p9-char";
      fresh.textContent = ch;
      var fromEnd = str.length - 1 - i;
      var stagger = fromEnd === 1 ? "1" : fromEnd === 0 ? "2" : null;
      if (i < same || ch < "0" || ch > "9") {
        fresh.setAttribute("data-same", "");
        el.appendChild(fresh);
        return;
      }
      var slot = document.createElement("span");
      slot.className = "p9-slot";
      if (stagger) slot.setAttribute("data-stagger", stagger);
      var oldCh = prev[prev.length - (str.length - i)];
      if (oldCh !== undefined && oldCh >= "0" && oldCh <= "9") {
        var old = document.createElement("span");
        old.className = "p9-old";
        old.setAttribute("aria-hidden", "true");
        old.textContent = oldCh;
        slot.appendChild(old);
      }
      slot.appendChild(fresh);
      el.appendChild(slot);
    });
    // Force reflow so re-adding the class replays.
    // eslint-disable-next-line no-unused-expressions
    el.offsetHeight;
    el.classList.add("is-animating");
  }

  document.addEventListener("click", function (e) {
    var animateBtn = e.target.closest("button[data-proto]");
    if (animateBtn) {
      var proto = animateBtn.getAttribute("data-proto");
      var card = findCard(animateBtn);
      if (!card) return;
      switch (proto) {
        case "9": {
          var p9 = card.querySelector("[data-proto-number]");
          if (!p9) break;
          // A new two-integer-digit + "." + two-decimal number.
          var intPart = Math.floor(Math.random() * 90) + 10;
          var decPart = Math.floor(Math.random() * 100);
          p9Set(p9, String(intPart) + "." + String(decPart).padStart(2, "0"));
          break;
        }
      }
      return;
    }
  });
})();
