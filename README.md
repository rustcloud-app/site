# RustCloud Site

Одностраничный сайт [RustCloud](https://github.com/rustcloud-app/RustCloud), собранный на том же GPU-движке Rune (`wasm32-unknown-unknown`) и публикуемый через GitHub Pages.

## Локальная сборка

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.129 --locked
cargo build --release --target wasm32-unknown-unknown --lib
mkdir -p dist
wasm-bindgen --target web --no-typescript --out-dir dist target/wasm32-unknown-unknown/release/rustcloud_site.wasm
cp index.html favicon.svg dist/
```

После этого откройте `dist/` через любой локальный HTTP-сервер (`python -m http.server -d dist 8080`).

## Публикация

Workflow `.github/workflows/pages.yml` собирает `.wasm` и публикует `dist/` в GitHub Pages при пуше в ветку `main`. В настройках репозитория выберите `Settings -> Pages -> Source: GitHub Actions`.
