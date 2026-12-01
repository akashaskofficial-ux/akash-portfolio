# Akash S Kumar — Portfolio

Personal portfolio of Akash S Kumar, UX engineer. Designed in Figma, built with Claude Code.

## View it

Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 4321
```

Then visit http://localhost:4321. `phone.html` shows the site inside a phone frame for checking the mobile layout.

## Files

- `index.html` — the site (a full HTML page).
- `portfolio.src.html` — the source fragment that `index.html` is built from.
- `akash-portfolio-sample.html` — the same fragment, used for the published preview.
- `img/` — images used by the site.
- `assets/` — shared `site.css`, `site.js`, self-hosted fonts and Lenis.
- `vercel.json` — response headers for the Vercel deployment.

## Changing images or assets

Files in `assets/` and `img/` are served with `Cache-Control: public, max-age=31536000, immutable`, so browsers keep them for a year without checking for a new version. When an image or asset changes, save it under a new file name (for example `cover-v2.jpg` or `site.2.css`) and update the references to it. Don't overwrite the old file in place: visitors who already have it will keep seeing the old one. HTML pages are revalidated on every visit, so they pick up the new file names right away.
