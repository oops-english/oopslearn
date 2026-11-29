(function () {
  "use strict";
  const STORAGE_KEY = "oopsAccessibleMode";
  const labels = { on: "Normal Mode", off: "Accessible Mode" };
  function loadMode() {
    try { return localStorage.getItem(STORAGE_KEY) === "true"; } catch (_) { return false; }
  }
  function applyMode(enabled) {
    document.body.classList.toggle("accessible", Boolean(enabled));
    document.body.dataset.accessibleMode = enabled ? "on" : "off";
    document.documentElement.classList.toggle("accessible-mode", Boolean(enabled));
    const button = document.getElementById("modeBtn");
    if (button) {
      button.setAttribute("aria-pressed", String(Boolean(enabled)));
      button.setAttribute("aria-label", enabled ? "Switch to Normal Mode" : "Switch to Accessible Mode");
      button.textContent = enabled ? labels.on : labels.off;
    }
    document.dispatchEvent(new CustomEvent("oops:accessibility-changed", { detail: { enabled: Boolean(enabled) } }));
  }
  function setMode(enabled) {
    try { localStorage.setItem(STORAGE_KEY, String(Boolean(enabled))); } catch (_) {}
    applyMode(Boolean(enabled));
  }
  function toggleMode() { setMode(!loadMode()); }
  function addSkipLink() {
    if (document.querySelector(".oops-skip-link")) return;
    const main = document.querySelector("main") || document.querySelector('[role="main"]');
    if (!main) return;
    if (!main.id) main.id = "main-content";
    const link = document.createElement("a");
    link.className = "oops-skip-link";
    link.href = "#" + main.id;
    link.textContent = document.documentElement.lang === "vi" ? "Bỏ qua đến nội dung chính" : "Skip to main content";
    document.body.insertBefore(link, document.body.firstChild);
  }
  function init() {
    applyMode(loadMode());
    addSkipLink();
    const button = document.getElementById("modeBtn");
    if (button && !button.dataset.accessibilityBound) {
      button.dataset.accessibilityBound = "true";
      button.addEventListener("click", toggleMode);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.OopsAccessibility = { applyMode, loadMode, toggleMode, setMode };
})();