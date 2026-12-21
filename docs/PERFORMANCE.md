# Performance notes

In a local headless Chromium run, navigation timing reported DOMContentLoaded at 30.6 ms on PHP and 37.7 ms on the static smoke run. These single loopback observations exclude subsequent gallery rendering and do not predict real network performance. No Lighthouse score was measured.

Uncompressed catalog size was 293,691 bytes. The main JS entry was 7,978 bytes plus imported chunks. The 3,150,598-byte Babel bundle loads inside React previews. Browser caching matters for repeated compiles. Formatting and minification use separate on-demand imports. The gallery initially renders up to 18 cards and detaches frames outside an 80 px observer margin. Returning to a card restarts its state.

Measure a production HTTPS deployment with cold and warm cache, a mobile CPU profile and the React and library routes separately. Record LCP, INP, CLS and transferred bytes. Use compressed responses and compare with the same catalog and viewport.
