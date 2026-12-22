// Browser tests: generate a code, then decode the downloaded PNG to prove it
// scans back to exactly what was typed.
const { test, expect } = require("@playwright/test");
const { PNG } = require("pngjs");
const jsQR = require("jsqr");

function decode(dataUrl) {
  const png = PNG.sync.read(Buffer.from(dataUrl.split(",")[1], "base64"));
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  if (!result) return { text: null, width: png.width, height: png.height };
  // Read the raw bytes as UTF-8. QRCode.js adds a byte-order mark for non-ASCII
  // text, which phone scanners ignore, so drop it here too.
  const text = Buffer.from(result.binaryData).toString("utf8").replace(/^\uFEFF/, "");
  return { text, width: png.width, height: png.height };
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("generates a QR code that decodes back to the input", async ({ page }) => {
  const url = "https://razwanabdullah.github.io";
  await page.getByLabel("Text or URL").fill(url);
  await page.getByRole("button", { name: "Generate QR Code" }).click();

  const link = page.getByRole("link", { name: "Download QR Code" });
  await expect(link).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("QR code ready.");
  expect(await link.getAttribute("download")).toBe("qrcode-razwanabdullah-github-io.png");

  const decoded = decode(await link.getAttribute("href"));
  expect(decoded.text).toBe(url);
  expect(decoded.width).toBe(200);
});

test("respects the chosen size and encodes Unicode correctly", async ({ page }) => {
  await page.getByLabel("Size:").selectOption("300");
  await page.getByLabel("Text or URL").fill("বাংলা QR ✓");
  await page.getByLabel("Text or URL").press("Enter"); // Enter also generates
  const href = await page.getByRole("link", { name: "Download QR Code" }).getAttribute("href");
  const decoded = decode(href);
  expect(decoded.width).toBe(300);
  expect(decoded.text).toBe("বাংলা QR ✓");
});

test("encodes emoji and accented text", async ({ page }) => {
  for (const text of ["Café ☕ 🚀", "é", "ߐ", "1 ৳ = 1 taka"]) {
    await page.getByLabel("Text or URL").fill(text);
    await page.getByRole("button", { name: "Generate QR Code" }).click();
    const href = await page.getByRole("link", { name: "Download QR Code" }).getAttribute("href");
    expect(decode(href).text).toBe(text);
  }
});

test("shows an inline error for empty input instead of a popup", async ({ page }) => {
  page.on("dialog", () => { throw new Error("no alert() dialogs expected"); });
  await page.getByRole("button", { name: "Generate QR Code" }).click();
  await expect(page.getByRole("status")).toHaveText("Please enter text or a URL.");
  await expect(page.getByRole("link", { name: "Download QR Code" })).toBeHidden();
});

test("warns when the colour is too pale to scan reliably", async ({ page }) => {
  await page.locator("#qrColor").fill("#ffeb3b");
  await page.getByLabel("Text or URL").fill("hello");
  await page.getByRole("button", { name: "Generate QR Code" }).click();
  await expect(page.getByRole("status")).toContainText("may not scan");
});

test("uses the chosen background colour and still scans", async ({ page }) => {
  await page.locator("#qrBackground").fill("#fff3c4");
  await page.getByLabel("Text or URL").fill("custom background");
  await page.getByRole("button", { name: "Generate QR Code" }).click();
  await expect(page.getByRole("status")).toHaveText("QR code ready.");
  const href = await page.getByRole("link", { name: "Download QR Code" }).getAttribute("href");
  const png = PNG.sync.read(Buffer.from(href.split(",")[1], "base64"));
  // Light modules are drawn in the chosen colour; no pure white is left over.
  const colours = new Set();
  for (let i = 0; i < png.data.length; i += 4) colours.add(`${png.data[i]},${png.data[i + 1]},${png.data[i + 2]}`);
  expect(colours.has("255,243,196")).toBe(true);
  expect(colours.has("255,255,255")).toBe(false);
  expect(decode(href).text).toBe("custom background");
});

test("warns about inverted codes (light on dark)", async ({ page }) => {
  await page.locator("#qrColor").fill("#ffffff");
  await page.locator("#qrBackground").fill("#000000");
  await page.getByLabel("Text or URL").fill("inverted");
  await page.getByRole("button", { name: "Generate QR Code" }).click();
  await expect(page.getByRole("status")).toContainText("lighter than its background");
});

test("copies the Base64 image to the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByLabel("Text or URL").fill("copy me");
  await page.getByRole("button", { name: "Generate QR Code" }).click();
  await page.getByRole("button", { name: "Copy as Base64" }).click();
  await expect(page.getByRole("status")).toHaveText("Base64 image copied to the clipboard.");
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip.startsWith("data:image/png;base64,")).toBe(true);
  expect(decode(clip).text).toBe("copy me");
});

test("toggles dark mode", async ({ page }) => {
  const toggle = page.getByRole("button", { name: /Dark Mode/ });
  await toggle.click();
  await expect(page.locator("body")).toHaveClass(/dark/);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(page.locator("body")).not.toHaveClass(/dark/);
});
