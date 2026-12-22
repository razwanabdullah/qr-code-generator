const test = require("node:test");
const assert = require("node:assert/strict");
const { parseHex, contrastRatio, isHardToScan, scanIssue, validateText, fileNameFor } = require("../../qr-utils.js");

test("parseHex reads 3- and 6-digit colours", () => {
  assert.deepEqual(parseHex("#000000"), { r: 0, g: 0, b: 0 });
  assert.deepEqual(parseHex("#fff"), { r: 255, g: 255, b: 255 });
  assert.deepEqual(parseHex("1a2B3c"), { r: 26, g: 43, b: 60 });
  assert.equal(parseHex("red"), null);
  assert.equal(parseHex("#12345"), null);
});

test("contrastRatio matches WCAG reference values", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#ffffff", "#ffffff"), 1);
  assert.ok(Math.abs(contrastRatio("#777777", "#ffffff") - 4.48) < 0.01);
});

test("pale colours are flagged as hard to scan", () => {
  assert.equal(isHardToScan("#000000"), false);
  assert.equal(isHardToScan("#1a73e8"), false);
  assert.equal(isHardToScan("#ffeb3b"), true); // yellow on white
  assert.equal(isHardToScan("#dddddd"), true);
  assert.equal(isHardToScan("not-a-colour"), true);
});

test("isHardToScan checks the chosen background too", () => {
  assert.equal(isHardToScan("#000000", "#1a1a1a"), true); // black on near-black
  assert.equal(isHardToScan("#000000", "#ffeb3b"), false); // black on yellow is fine
  assert.equal(isHardToScan("#000000", "nope"), true);
});

test("scanIssue explains what makes a colour pair risky", () => {
  assert.equal(scanIssue("#000000", "#ffffff"), "");
  assert.equal(scanIssue("#000000"), ""); // white background by default
  assert.equal(scanIssue("#dddddd", "#ffffff"), "low-contrast");
  assert.equal(scanIssue("#ffffff", "#000000"), "inverted");
  assert.equal(scanIssue("#1a73e8", "#fffde7"), "");
  assert.equal(scanIssue("red", "#ffffff"), "invalid");
});

test("validateText rejects empty and oversized input", () => {
  assert.equal(validateText("https://example.com"), "");
  assert.match(validateText("   "), /enter text/);
  assert.match(validateText(undefined), /enter text/);
  assert.equal(validateText("a".repeat(1273)), "");
  assert.match(validateText("a".repeat(1274)), /too long/);
  // Multi-byte characters count by bytes, not characters.
  assert.match(validateText("€".repeat(500)), /too long/);
});

test("fileNameFor builds a readable PNG name", () => {
  assert.equal(fileNameFor("https://github.com/razwanabdullah"), "qrcode-github-com-razwanabdullah.png");
  assert.equal(fileNameFor("Hello, World!"), "qrcode-hello-world.png");
  assert.equal(fileNameFor("!!!"), "qrcode.png");
  assert.ok(fileNameFor("x".repeat(200)).length <= "qrcode-.png".length + 40);
});
