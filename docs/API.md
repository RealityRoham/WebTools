# Internal contracts

GET data/motion.json returns an array of records. Each contains id, name, cat, desc, author, tags, bg, html, css and js. The integer bg indexes the preview color array. IDs must be unique lower-case URL slugs. Data is trusted build input. There are no write endpoints or accounts.

Use #editor/audio-wave, #react/audio-wave, #playground/audio-wave, #colors or #tools/7. An optional ?p= after the playground hash carries URI-encoded JSON controls. Drafts and saved metadata use the wt: prefix in localStorage. The runner receives one payload containing theme, CSS and either markup with JS or JSX. It accepts play, pause and numeric fractional progress on the transferred port. Logs return as strings.
