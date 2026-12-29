# RustCloud Site

**Русский** · [English](README.en.md)

Одностраничный сайт [RustCloud](https://github.com/rustcloud-app/RustCloud) со scrollytelling, параллаксом, интерактивной волной плеера и превью актуальных экранов приложения. Публикуется через GitHub Pages.

## Локальный просмотр

```bash
python -m http.server 8080
```

Откройте `http://localhost:8080` в браузере.

## Публикация

Workflow `.github/workflows/pages.yml` публикует статику (`index.html`, `styles.css`, `app.js`, `favicon.svg`, `assets/`) в GitHub Pages при пуше в ветку `main`.
