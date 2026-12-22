# QR Code Generator

[![tests](https://github.com/razwanabdullah/qr-code-generator/actions/workflows/tests.yml/badge.svg)](https://github.com/razwanabdullah/qr-code-generator/actions/workflows/tests.yml)
![Vanilla JS](https://img.shields.io/badge/vanilla-JS-f7df1e)
![Playwright](https://img.shields.io/badge/tested%20with-Playwright-2ead33)

Turn any text or URL into a QR code, pick a colour and size, and download it as a PNG. Plain HTML,
CSS and JavaScript, with no build step.

**Live demo:** [razwanabdullah.github.io/qr-code-generator](https://razwanabdullah.github.io/qr-code-generator/)

![QR Code Generator](docs/screenshot.png)

## Features
- Generate a QR code from text or a URL (button or Enter key)
- Choose the code colour, background colour and size (150 to 300 px)
- Download as PNG with a readable file name, or copy it as a Base64 data URL
- Full UTF-8 support, including Bangla, accents and emoji
- Warns when the code and background contrast too little for phones to scan (WCAG below 3:1), or when the code is inverted (light on dark), which many scanners can't read
- Dark mode, labelled form controls and an accessible status line instead of pop-up alerts

## Tests
Every push runs two layers of tests in GitHub Actions:

- **Unit** (`node --test`, no dependencies): colour parsing, WCAG contrast, input limits
  (QR capacity is 1,273 bytes at error correction H, counted in bytes, not characters) and file names.
- **Browser** (Playwright + Chromium): types text, generates the code, then **decodes the
  downloaded PNG with [jsQR](https://github.com/cozmo/jsQR)** and checks it matches the input
  exactly. Also covers size, emoji and Bangla text, empty input, the pale-colour and inverted-code warnings, a custom background colour, the
  clipboard copy and dark mode.

```
npm install
npx playwright install chromium
npm test
```

### A bug the tests found
The decode check showed that the published `qrcodejs` 1.0.0 build produced unreadable codes for
mixed text such as `বাংলা QR ✓`: everything after the first non-ASCII character came out wrong.
Its minified loop reuses one byte array for every character, so stale bytes leak into later ones.
The library is now served from `vendor/` with its UTF-8 step replaced by the browser's
`TextEncoder` (details in [vendor/README.md](vendor/README.md)), and two tests stop it coming back.

## Project structure
```
index.html          Page and form
style.css           Light and dark themes
script.js           UI: generate, download, copy, status messages
qr-utils.js         Pure helpers (contrast, validation, file names), shared with the unit tests
vendor/qrcode.js    QRCode.js 1.0.0 (MIT) with a UTF-8 fix
tests/unit/         Node unit tests
tests/e2e/          Playwright browser tests
```

## Run locally
Open `index.html` in a browser. Nothing to install.

## Licence

MIT. See [LICENSE](LICENSE). The bundled QRCode.js is also MIT ([vendor/LICENSE-qrcodejs](vendor/LICENSE-qrcodejs)).

## Author
**Razwan Abdullah** · [Portfolio](https://razwanabdullah.github.io) · [LinkedIn](https://www.linkedin.com/in/razwan-abdullah/) · [GitHub](https://github.com/razwanabdullah)
