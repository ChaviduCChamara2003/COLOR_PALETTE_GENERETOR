const generateBtn = document.getElementById("generate-btn");
const themeToggle = document.getElementById("theme-toggle");
const paletteContainer = document.querySelector(".palette-container");
const paletteStatus = document.getElementById("palette-status");
let statusTimer;

generateBtn.addEventListener("click", generatePalette);
themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  localStorage.setItem("palette-theme", theme);
});

paletteContainer.addEventListener("click", (event) => {
  const target = event.target.closest("button, .color");
  if (!target) return;

  const colorBox = target.closest(".color-box");
  if (!colorBox) return;

  if (target.classList.contains("lock-btn")) {
    const isLocked = target.getAttribute("aria-pressed") !== "true";
    target.setAttribute("aria-pressed", String(isLocked));
    target.setAttribute("aria-label", isLocked ? "Unlock color" : "Lock color");
    target.title = isLocked ? "Unlock color" : "Lock color";

    const icon = target.querySelector("i");
    icon.classList.toggle("fa-lock", isLocked);
    icon.classList.toggle("fa-lock-open", !isLocked);
    showStatus(isLocked ? "Color locked." : "Color unlocked.");
    return;
  }

  if (target.classList.contains("copy-btn") || target.classList.contains("color")) {
    copyColor(colorBox);
  }
});

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const isTyping = target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName);

  if (event.code === "Space" && !event.repeat && !isTyping &&
      !event.altKey && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    generatePalette();
  }
});

async function copyColor(colorBox) {
  const color = colorBox.querySelector(".hex-value").textContent;

  try {
    await navigator.clipboard.writeText(color);
    showStatus(`${color} copied to clipboard.`);
  } catch (error) {
    console.error("Unable to copy color to clipboard:", error);
    showStatus("Couldn't copy the color. Check clipboard permissions.");
  }
}

function showStatus(message) {
  paletteStatus.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    paletteStatus.textContent = "";
  }, 2000);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeToggle.title = `Switch to ${isDark ? "light" : "dark"} mode`;
  themeToggle.querySelector("i").className = isDark ? "fas fa-sun" : "fas fa-moon";
  themeToggle.querySelector("span").textContent = isDark ? "Light mode" : "Dark mode";
}

function generatePalette() {
  let updatedCount = 0;

  document.querySelectorAll(".color-box").forEach((box) => {
    if (box.querySelector(".lock-btn").getAttribute("aria-pressed") === "true") return;

    const color = generateRandomColor();
    box.querySelector(".color").style.backgroundColor = color;
    box.querySelector(".hex-value").textContent = color;
    updatedCount += 1;
  });

  showStatus(updatedCount ? "Palette generated." : "All colors are locked.");
}

function generateRandomColor() {
  const digits = "0123456789ABCDEF";
  let color = "#";

  for (let i = 0; i < 6; i++) {
    color += digits[Math.floor(Math.random() * digits.length)];
  }

  return color;
}

applyTheme(
  localStorage.getItem("palette-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
);
generatePalette();
