# Development

```bash
npm install
npm start
```

| Command | What it does |
|---|---|
| `npm start` | Builds the UI and runs Moblog. |
| `npm test` | Tests how debugger events are translated and formatted. |
| `npm run dist` | Builds `Moblog.app` and the `.dmg` into `dist/`, signed for this computer only. |
| `npm run dist:signed` | The same, signed with the Developer ID and notarized by Apple. This is the one to release. |
| `npm run site:dev` | Runs the website at `http://localhost:3000/moblog`. |
| `npm run site` | Exports the website to `site/out/`. |

## Project structure

The UI is a Next.js app (React, SCSS modules, zustand) exported to static files and loaded by Electron over an `app://`
protocol.

```
main.js               Electron main: the window, its settings, IPC
preload.cjs           IPC bridge for the UI
lib/inspector.js      finds apps through Metro and keeps a connection to each
lib/cdp.js            translates debugger events
lib/protocol.js       serves the exported UI over app://
app/                  the UI's page and its parts
src/                  shared components, hooks, store, utils and global styles
site/                 the website
build/                app icon
assets/               README images
```

## The website

`site/` runs the real UI from `app/`. `site/app/partials/demo.js` stands in for Electron and a running app, with sample
data. Every push to `develop` that changes the UI or the site publishes it to GitHub Pages.
