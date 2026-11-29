(function () {
  "use strict";
  const STORAGE_KEY = "oopsAccessibleMode";
  function modeLabel(enabled) {
    const vi = (document.documentElement.lang || "").toLowerCase().startsWith("vi");
    return enabled ? (vi ? "Chế độ thường" : "Normal Mode") : (vi ? "Chế độ tiếp cận" : "Accessible Mode");
  }
  function applyMode(enabled) {
    const active = Boolean(enabled);
    document.body.classList.toggle("accessible", active);
    document.body.dataset.accessibleMode = active ? "on" : "off";
    document.documentElement.classList.toggle("accessible-mode", active);
    const button = document.getElementById("modeBtn");
    if (button) {
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", modeLabel(active));
      button.textContent = modeLabel(active);
    }
    const switchControl = document.getElementById("accessibilityToggle");
    if (switchControl) {
      switchControl.setAttribute("aria-checked", String(active));
      switchControl.setAttribute("aria-label", active ? "Tắt chế độ tiếp cận" : "Bật chế độ tiếp cận");
    }
    let status = document.getElementById("oops-accessibility-status");
    if (!status) {
      status = document.createElement("span");
      status.id = "oops-accessibility-status";
      status.className = "oops-visually-hidden";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      document.body.appendChild(status);
    }
    status.textContent = modeLabel(active) + (document.documentElement.lang.toLowerCase().startsWith("vi") ? " đã được bật." : " enabled.");
    document.dispatchEvent(new CustomEvent("oops:accessibility-changed", { detail: { enabled: active } }));
  }
  function addSkipLink() {
    if (document.querySelector(".oops-skip-link")) return;
    const main = document.querySelector("main") || document.querySelector('[role="main"]');
    if (!main) return;
    if (!main.id) main.id = "main-content";
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    const link = document.createElement("a");
    link.className = "oops-skip-link";
    link.href = "#" + main.id;
    link.textContent = document.documentElement.lang.toLowerCase().startsWith("vi") ? "Bỏ qua đến nội dung chính" : "Skip to main content";
    link.addEventListener("click", () => { main.focus({ preventScroll: true }); });
    document.body.insertBefore(link, document.body.firstChild);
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
    const switchControl = document.getElementById("accessibilityToggle");
    if (switchControl && !switchControl.dataset.accessibilityBound) {
      switchControl.dataset.accessibilityBound = "true";
      switchControl.addEventListener("click", () => setMode(!loadMode()));
    }
    if (button && !button.dataset.accessibilityBound) {
      button.dataset.accessibilityBound = "true";
      button.addEventListener("click", toggleMode);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.OopsAccessibility = { applyMode, loadMode, toggleMode, setMode };
})();