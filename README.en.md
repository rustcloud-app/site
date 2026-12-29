# RustCloud Site

**English** · [Русский](README.md)

Single-page landing site for [RustCloud](https://github.com/rustcloud-app/RustCloud) featuring scrollytelling, parallax, an interactive player waveform, and previews of the actual app screens. Hosted on GitHub Pages.

## Local preview

```bash
python -m http.server 8080
```

Open `http://localhost:8080` in your browser.

## Deployment

`.github/workflows/pages.yml` publishes the static assets (`index.html`, `styles.css`, `app.js`, `favicon.svg`, `assets/`) to GitHub Pages on push to `main`.
