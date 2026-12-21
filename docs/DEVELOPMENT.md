# Local development

Run `npm ci` with Node 22+ and Python 3 on PATH. `npm run build` regenerates data, icons, dist and docs/LICENSES.md. Use `npm run lint` for ESLint and Stylelint and `npm test` for dataset constraints. Restart or reload the local PHP page after a build. Run a separate server for browser tests as described in TESTING.md.

Edit source in assets or scripts. Keep dependencies pinned in package-lock.json. Treat npm build inputs as trusted and review new license terms before updating. CI runs syntax, build, lint, static export and Chromium checks. Browser releases and CI infrastructure may differ from the local run.
