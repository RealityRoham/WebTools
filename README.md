# WebTools

![PHP 8.2+](https://img.shields.io/badge/PHP-8.2%2B-5865aa) ![React 18](https://img.shields.io/badge/React-18-166a87)

**Design. Animate. Build.** A local-first motion library and developer workspace by **RohaM** (RealityRoham).

![WebTools motion library](docs/library.png)

## Run the supplied build

Extract the archive, enter WebTools and run the following command with PHP 8.2 or newer.

```sh
php -S localhost:8000
```

Open [localhost:8000](http://localhost:8000). No database, API keys, Composer or npm install is needed to run the included build. Use HTTP instead of opening index.php directly. [راهنمای فارسی](docs/FA.md)

## Explore

- Search 204 examples, including 13 supplied components, 36 WebTools designs and 155 adaptations of MIT-licensed motion libraries. The count includes directional entrances, exits and reverse effects. Preview in place, bookmark, replay or open code.
- Press Ctrl or Command + K and type “Audio wave”. Use the editor to change the bars, open Motion controls to add a keyframe, or convert the saved HTML to React. View the generated TSX and run it locally in the preview. Download the project from Export ZIP.
- Choose Color studio to mix palettes, check contrast and export design tokens. Developer tools offers 29 utilities including responsive preview, CSS layout generators, formatters and encoders.
- Preferences, saved colors, drafts, recently viewed items and per-example motion presets are local to this browser. Share in the playground copies a URL with the motion parameters.

![Editor](docs/editor.png)

## Implementation

PHP emits the entry page and security headers. Vanilla ES modules power the gallery and tools. React renders the motion controls. CodeMirror 5 edits source. Separate sandboxed documents run previews with local React 18 and Babel Standalone where requested. The build bundles the code, Inter font and icons. See [architecture](docs/ARCHITECTURE.md) and [data contract](docs/API.md).

## Guides

[Install](docs/INSTALLATION.md) · [Deploy and publish](docs/DEPLOYMENT.md) · [Develop](docs/DEVELOPMENT.md) · [Add examples](docs/ANIMATION_GUIDE.md) · [React](docs/REACT_GUIDE.md) · [Tools](docs/TOOLS_GUIDE.md) · [Tests](docs/TESTING.md) · [Performance](docs/PERFORMANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Limitations](docs/FAQ.md)

## Contribute and publish

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Target repository [RealityRoham/WebTools](https://github.com/RealityRoham/WebTools). This is an independent build from the supplied files. Remote contents and existing licensing could not be verified. Check the [license recommendation](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md) before distributing any part.
