# jones-ltc-website
website for Jones Pharmacy store

## Phase 1 draft

- `src/site.config.mjs`: contact facts, inquiry destination, draft switch.
- `src/pages/*.html`: page text. `{{tbc:...}}` marks a fact the owner still has to confirm.
- `src/forms.mjs`: every form's fields and messages. Pages place one with `{{form:id}}`.
- `server/`: rules for the future form intake, including the 10-photo limit. Not running yet.
- `src/assets/`: styles, scripts, 3D models (`scene.js`, three.js 0.160.0), fonts, logo.
- `node build.mjs` (Node.js, nothing to install) writes `dist/` (the six real pages, for hosting) and `preview/` (one file, private preview). Neither folder is committed.
- To view locally, serve the folder (`npx http-server dist`); the 3D models do not load from `file://`.
- Every change to `main` publishes `dist/` to GitHub Pages as a test site (`.github/workflows/pages.yml`). While `draft` is true, each page asks search engines not to list it.

## Switches in `src/site.config.mjs`

- `endpoints.patient` and `endpoints.business` are empty, so every form checks its entries and sends nothing. Fill in `patient` only after the secure fax intake is tested and approved (`server/README.md`).
- `ncDelivery` is off. Turn it on only after the North Carolina permit is verified active.
- `social`: add the full address of each official page. Empty ones are not shown.

Before launch: replace the logo (this copy is the 276x223 image embedded in the brief) with the original PNG, resolve every `{{tbc}}`, connect the forms, set `draft: false`, get pharmacy approval.

Stock photos, cropped, under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), until the owner's photos arrive: `shelves.webp` by [Sascha Pohflepp](https://www.flickr.com/photos/saschapohflepp/2686818720), `vial.webp` by [JustinLing](https://www.flickr.com/photos/66368850@N00/6577112173), `blister-photo.webp` by [Iqbal Osman](https://www.flickr.com/photos/82066314@N06/11130321603). Keep the credit line on Home while they are in use.
