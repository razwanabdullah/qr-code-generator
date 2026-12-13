# Vendored libraries

## qrcode.js
[QRCode.js](https://github.com/davidshimjs/qrcodejs) 1.0.0 by davidshimjs, MIT licence
(`LICENSE-qrcodejs`). Served from this repo instead of a CDN so the app works offline and on
GitHub Pages with no third-party requests.

**One local patch** in `QR8bitByte`: text is now turned into bytes with `TextEncoder` (UTF-8).
The browser tests found that the published `qrcode.min.js` produced wrong codes for text that
mixes non-ASCII and ASCII characters (for example `বাংলা QR ✓` scanned as garbage after the first
space), because its minified loop reuses one byte array for every character. The original
hand-written encoder also had off-by-one ranges and could not encode emoji.
