// Small pure helpers. Loaded in the browser as a plain script (window.QRUtils)
// and required by the unit tests in Node.
(function (root) {
  /** "#1a2b3c" or "#abc" -> {r, g, b}, or null when it isn't a hex colour. */
  function parseHex(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return null;
    var h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }

  /** WCAG relative luminance, 0 (black) to 1 (white). */
  function luminance(rgb) {
    var c = [rgb.r, rgb.g, rgb.b].map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  /** WCAG contrast ratio between two hex colours (1 to 21). */
  function contrastRatio(a, b) {
    var la = luminance(parseHex(a)), lb = luminance(parseHex(b));
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  /**
   * Phone cameras struggle with pale codes on a white background. Below a 3:1
   * contrast ratio we warn the user before they print or share the code.
   */
  function isHardToScan(color, background) {
    var bg = background || "#ffffff";
    if (!parseHex(color) || !parseHex(bg)) return true;
    return contrastRatio(color, bg) < 3;
  }

  /**
   * What, if anything, makes this colour pair risky to scan:
   *  "invalid"      - a colour isn't a hex value
   *  "low-contrast" - contrast below 3:1 (see isHardToScan)
   *  "inverted"     - code lighter than its background; many phone scanners
   *                   only read dark modules on a light background
   *  ""             - fine
   */
  function scanIssue(color, background) {
    var bg = background || "#ffffff";
    if (!parseHex(color) || !parseHex(bg)) return "invalid";
    if (contrastRatio(color, bg) < 3) return "low-contrast";
    if (luminance(parseHex(color)) > luminance(parseHex(bg))) return "inverted";
    return "";
  }

  /** Validate the text box. Returns an error message, or "" when it's fine. */
  function validateText(text) {
    var t = String(text || "").trim();
    if (!t) return "Please enter text or a URL.";
    // Byte capacity of a version 40 QR code at error correction level H.
    if (new TextEncoder().encode(t).length > 1273) return "That's too long for one QR code (max 1,273 bytes).";
    return "";
  }

  /** A readable file name for the download, based on the text. */
  function fileNameFor(text) {
    var slug = String(text || "")
      .replace(/^https?:\/\//i, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
    return "qrcode" + (slug ? "-" + slug : "") + ".png";
  }

  var api = { parseHex: parseHex, contrastRatio: contrastRatio, isHardToScan: isHardToScan, scanIssue: scanIssue, validateText: validateText, fileNameFor: fileNameFor };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.QRUtils = api;
})(this);
