const generateBtn = document.getElementById("generateBtn");
const qrText = document.getElementById("qrText");
const qrContainer = document.getElementById("qrContainer");
const downloadLink = document.getElementById("downloadLink");
const copyBase64Btn = document.getElementById("copyBase64Btn");
const toggleDarkMode = document.getElementById("toggleDarkMode");
const statusEl = document.getElementById("status");

function showStatus(message, kind) {
  statusEl.textContent = message;
  statusEl.className = kind || "";
}

function generate() {
  const text = qrText.value.trim();
  const size = parseInt(document.getElementById("qrSize").value, 10);
  const color = document.getElementById("qrColor").value;

  qrContainer.innerHTML = "";
  downloadLink.style.display = "none";
  copyBase64Btn.style.display = "none";

  const error = QRUtils.validateText(text);
  if (error) {
    showStatus(error, "error");
    qrText.focus();
    return;
  }

  new QRCode(qrContainer, {
    text,
    width: size,
    height: size,
    colorDark: color,
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H,
  });

  // QRCode.js draws to a canvas synchronously, so read the PNG straight from it
  // (no waiting for the <img> it creates).
  const canvas = qrContainer.querySelector("canvas");
  const dataUrl = canvas ? canvas.toDataURL("image/png") : qrContainer.querySelector("img")?.src;
  if (!dataUrl) {
    showStatus("Sorry, the QR code couldn't be drawn in this browser.", "error");
    return;
  }

  downloadLink.href = dataUrl;
  downloadLink.download = QRUtils.fileNameFor(text);
  downloadLink.style.display = "block";
  copyBase64Btn.style.display = "inline-block";
  copyBase64Btn.onclick = () => {
    navigator.clipboard.writeText(dataUrl).then(
      () => showStatus("Base64 image copied to the clipboard.", "ok"),
      () => showStatus("Couldn't copy. Your browser blocked clipboard access.", "error"),
    );
  };

  if (QRUtils.isHardToScan(color)) {
    showStatus("This colour is very light, so phones may not scan it. Try a darker colour.", "warn");
  } else {
    showStatus("QR code ready.", "ok");
  }
}

generateBtn.addEventListener("click", generate);
qrText.addEventListener("keydown", (e) => {
  if (e.key === "Enter") generate();
});

// 🌙 Dark Mode Toggle
toggleDarkMode.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  toggleDarkMode.setAttribute("aria-pressed", String(dark));
});
