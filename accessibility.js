(function () {
  "use strict";
  const MODE_KEY = "oopsAccessibleMode";
  const RATE_KEY = "oopsTtsRate";
  let rate = 1;
  try { rate = Math.min(1.8, Math.max(0.6, parseFloat(localStorage.getItem(RATE_KEY)) || 1)); } catch (_) {}

  const $ = (id) => document.getElementById(id);
  const isVi = () => (document.documentElement.lang || "vi").toLowerCase().startsWith("vi");
  const label = (on) => on ? (isVi() ? "Chế độ thường" : "Normal Mode") : (isVi() ? "Chế độ tiếp cận" : "Accessible Mode");
  const getMode = () => { try { return localStorage.getItem(MODE_KEY) === "true"; } catch (_) { return false; } };

  function ensureAssistiveStructure() {
    const main = document.querySelector("main") || document.querySelector('[role="main"]');
    if (main) {
      if (!main.id) main.id = "main-content";
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      let skip = document.querySelector(".oops-skip-link");
      if (!skip) {
        skip = document.createElement("a");
        skip.className = "oops-skip-link";
        skip.href = "#" + main.id;
        skip.textContent = isVi() ? "Bỏ qua điều hướng, đến nội dung chính" : "Skip navigation, go to main content";
        document.body.insertBefore(skip, document.body.firstChild);
      } else {
        skip.href = "#" + main.id;
      }
      skip.addEventListener("click", () => {
        window.setTimeout(() => { try { main.focus(); } catch (_) {} }, 0);
      });
    }

    if (!$("oops-a11y-announcer")) {
      const live = document.createElement("div");
      live.id = "oops-a11y-announcer";
      live.className = "oops-visually-hidden";
      live.setAttribute("role", "status");
      live.setAttribute("aria-live", "polite");
      live.setAttribute("aria-atomic", "true");
      document.body.appendChild(live);
    }

    document.querySelectorAll("button, a, input, select, textarea").forEach((el) => {
      if (!el.hasAttribute("aria-label") && !el.getAttribute("aria-labelledby")) {
        const title = el.getAttribute("title");
        const text = (el.innerText || el.value || "").trim();
        if (title && !text) el.setAttribute("aria-label", title);
      }
    });
  }

  function getVoices() {
    if (!("speechSynthesis" in window)) return [];
    return window.speechSynthesis.getVoices() || [];
  }
  function voiceFor(lang) {
    const voices = getVoices();
    const prefix = lang.toLowerCase();
    return voices.find(v => v.lang.toLowerCase().replace("_", "-").startsWith(prefix)) || null;
  }
  function speak(text, lang) {
    if (!("speechSynthesis" in window) || !text) {
      announce(isVi() ? "Trình duyệt không hỗ trợ đọc văn bản." : "Text-to-speech is not supported by this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text).slice(0, 3500));
    utterance.lang = lang || (isVi() ? "vi-VN" : "en-US");
    utterance.rate = rate;
    const voice = voiceFor(utterance.lang.slice(0, 2));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }
  function announce(message) {
    const live = $("oops-a11y-announcer");
    if (live) live.textContent = message;
  }
  function readMain() {
    const main = document.querySelector("main") || document.querySelector('[role="main"]');
    if (!main) return;
    const clone = main.cloneNode(true);
    clone.querySelectorAll("button,input,select,textarea,script,style,.oops-visually-hidden").forEach(n => n.remove());
    const text = (clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim();
    if (text) speak(text);
  }
  function stopReading() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    announce(isVi() ? "Đã dừng đọc." : "Reading stopped.");
  }

  function renderDock(active) {
    let dock = $("oops-a11y-dock");
    if (!active) { if (dock) dock.remove(); stopReading(); return; }
    if (dock) return;
    dock = document.createElement("section");
    dock.id = "oops-a11y-dock";
    dock.setAttribute("aria-label", isVi() ? "Công cụ hỗ trợ tiếp cận" : "Accessibility tools");
    dock.innerHTML =
      '<strong class="oops-a11y-title">' + (isVi() ? "Hỗ trợ tiếp cận" : "Accessibility tools") + '</strong>' +
      '<div class="oops-a11y-controls">' +
      '<button type="button" id="oops-read-main">' + (isVi() ? "Đọc nội dung" : "Read page") + '</button>' +
      '<button type="button" id="oops-stop-reading">' + (isVi() ? "Dừng đọc" : "Stop") + '</button>' +
      '<button type="button" id="oops-rate-down" aria-label="Giảm tốc độ đọc">−</button>' +
      '<span id="oops-rate-val" aria-live="polite">' + rate.toFixed(1) + '×</span>' +
      '<button type="button" id="oops-rate-up" aria-label="Tăng tốc độ đọc">+</button>' +
      '</div>';
    document.body.appendChild(dock);
    $("oops-read-main").addEventListener("click", readMain);
    $("oops-stop-reading").addEventListener("click", stopReading);
    $("oops-rate-up").addEventListener("click", () => changeRate(0.1));
    $("oops-rate-down").addEventListener("click", () => changeRate(-0.1));
  }
  function changeRate(delta) {
    rate = Math.min(1.8, Math.max(0.6, +(rate + delta).toFixed(1)));
    try { localStorage.setItem(RATE_KEY, String(rate)); } catch (_) {}
    const value = $("oops-rate-val");
    if (value) value.textContent = rate.toFixed(1) + "×";
    announce((isVi() ? "Tốc độ đọc " : "Reading speed ") + rate.toFixed(1));
  }

  function applyMode(enabled) {
    const active = Boolean(enabled);
    if (!document.body) return;
    document.body.classList.toggle("accessible", active);
    document.body.dataset.accessibleMode = active ? "on" : "off";
    document.documentElement.classList.toggle("accessible-mode", active);
    ["modeBtn", "accessibilityToggle"].forEach(id => {
      const control = $(id);
      if (!control) return;
      control.setAttribute(control.getAttribute("role") === "switch" ? "aria-checked" : "aria-pressed", String(active));
      if (id === "modeBtn") {
        control.setAttribute("aria-label", label(active));
        control.textContent = label(active);
      }
    });
    renderDock(active);
    announce(active ? (isVi() ? "Đã bật chế độ tiếp cận." : "Accessible mode enabled.") : (isVi() ? "Đã tắt chế độ tiếp cận." : "Accessible mode disabled."));
    document.dispatchEvent(new CustomEvent("oops:accessibility-changed", { detail: { enabled: active } }));
  }
  function setMode(enabled) {
    const active = Boolean(enabled);
    try { localStorage.setItem(MODE_KEY, String(active)); } catch (_) {}
    applyMode(active);
  }
  function toggleMode() { setMode(!getMode()); }

  function init() {
    ensureAssistiveStructure();
    applyMode(getMode());
    ["modeBtn", "accessibilityToggle"].forEach(id => {
      const control = $(id);
      if (control && !control.dataset.oopsA11yBound) {
        control.dataset.oopsA11yBound = "true";
        control.addEventListener("click", toggleMode);
      }
    });
    document.addEventListener("keydown", e => {
      if (e.altKey && e.key.toLowerCase() === "a") { e.preventDefault(); toggleMode(); }
      if (e.key === "Escape") stopReading();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.OopsAccessibility = { applyMode, loadMode: getMode, toggleMode, setMode, speakText: speak, stopReading, readMain };
})();