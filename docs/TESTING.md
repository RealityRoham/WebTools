# Verification report · 2026-12-22

Local Linux run using PHP 8.4.28 and headless Chromium 158.0.8127.0 driven by Playwright.

| Check | Observed result |
| --- | --- |
| PHP CLI syntax, ESLint, Stylelint, build and dataset checks | Passed |
| HTML preview sweep | 204 of 204 produced DOM output. Sampled button clicks on 13 supplied entries. Checked animation objects on noninteractive keyframe entries. |
| React sweep | 204 of 204 generated components compiled and mounted with child nodes and no captured console errors at the observation point. |
| Smoke suite | 29 default tool outputs, invalid JSON, Persian Base64, color contrast, command search, filters, theme, bookmarking, views, clipboard, format action, error recovery, React ZIP, playback and preset/share checks passed. |
| Narrow layout | Checked document width at 375 px across main routes and tool pages. Also reviewed a 360 px library screenshot. |
| Isolation | Preview read of parent.document returned SecurityError. Tested inline click and style conversion. |
| Static | PHP CLI export served over local HTTP passed the smoke suite. |
| Downloaded project | A Letter cascade TSX export using CSS Modules built with Vite 6.4.6. After correcting the wrapper class reference the output contained CSS and keyframes. |

## Reproduce

Use npm ci, npm run build, php -l index.php, npm run lint and npm test. Start the PHP server on 127.0.0.1:8123 in another terminal. Then run the following commands in a Python virtual environment.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
python tests/boundary.py
python tests/catalog.py
python tests/react.py
```

BASE sets the server URL including a trailing slash. CHROME can specify the browser executable. Replace the server with a static HTTP server rooted at public after npm run static to check the static export.

These checks do not establish pixel fidelity, validate all parameter combinations, exercise all controls on every component or type-check downloaded TSX. Firefox, WebKit, physical phones, Docker, GitHub Actions, shared hosting, screen readers and deployment were not tested here.
