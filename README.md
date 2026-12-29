# jones-ltc-website
website for Jones Pharmacy store

## Phase 1 draft

- `src/site.config.mjs`: contact facts, inquiry destination, draft switch.
- `src/pages/*.html`: page text. `{{tbc:...}}` marks a fact the owner still has to confirm.
- `src/assets/`: styles, scripts, 3D models (`scene.js`, three.js 0.160.0), fonts, logo.
- `node build.mjs` (Node.js, nothing to install) writes `dist/` (the six real pages, for hosting) and `preview/` (one file, private preview). Neither folder is committed.
- To view locally, serve the folder (`npx http-server dist`); the 3D models do not load from `file://`.
- Every change to `main` publishes `dist/` to GitHub Pages as a test site (`.github/workflows/pages.yml`). While `draft` is true, each page asks search engines not to list it.

Before launch: replace the logo (this copy is the 276x223 image embedded in the brief) with the original PNG, resolve every `{{tbc}}`, connect and server-validate the inquiry form, set `draft: false`, get pharmacy approval. No patient or provider form exists in this code on purpose.
