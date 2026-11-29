(function () {
  "use strict";
  const STORAGE_KEY = "oopsAccessibleMode";
  const PROFILE_KEY = "oopsAccessibilityProfile"; // 'blind', 'deaf', 'dyslexia', 'all'
  const TTS_RATE_KEY = "oopsTtsRate";

  let currentProfile = localStorage.getItem(PROFILE_KEY) || "all";
  let ttsRate = parseFloat(localStorage.getItem(TTS_RATE_KEY)) || 1.0;

  function loadMode() {
    try { return localStorage.getItem(STORAGE_KEY) === "true"; }
    catch (_) { return false; }
  }

  function isVietnamese() {
    return (document.documentElement.lang || "").toLowerCase().startsWith("vi");
  }

  function modeLabel(enabled) {
    const vi = isVietnamese();
    return enabled ? (vi ? "Chế độ thường" : "Normal Mode") : (vi ? "Chế độ tiếp cận" : "Accessible Mode");
  }

  // 1. HỆ THỐNG ĐỌC VĂN BẢN THÔNG MINH (WEB SPEECH API CHO NGƯỜI KHIẾM THỊ)
  function speakText(text, lang = "en-US") {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel(); // Dừng câu đang đọc dở
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = lang;
    utterance.rate = ttsRate;
    window.speechSynthesis.speak(utterance);
  }

  // Tự động đọc khi người khiếm thị di chuyển chuột hoặc bấm phím Tab vào phần tử
  function bindAutoScreenReader(active) {
    if (active && (currentProfile === "blind" || currentProfile === "all")) {
      document.addEventListener("focusin", handleElementFocus);
    } else {
      document.removeEventListener("focusin", handleElementFocus);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }
  }

  function handleElementFocus(e) {
    const el = e.target;
    if (!el || el.closest("#oops-a11y-dock")) return;
    const textToRead = el.getAttribute("aria-label") || el.innerText || el.placeholder || el.alt;
    if (textToRead && textToRead.length < 250) {
      // Nhận diện tự động tiếng Việt hay tiếng Anh để chọn giọng đọc chuẩn
      const hasVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(textToRead);
      speakText(textToRead, hasVietnamese ? "vi-VN" : "en-US");
    }
  }

  // 2. PHẢN HỒI TRỰC QUAN CHO NGƯỜI KHIẾM THÍNH (VISUAL CUES & SUBTITLE BANNER)
  function triggerVisualCue(message, type = "info") {
    if (!loadMode() || (currentProfile !== "deaf" && currentProfile !== "all")) return;
    let banner = document.getElementById("oops-visual-cue-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "oops-visual-cue-banner";
      banner.style.cssText = `
        position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
        z-index: 10000; padding: 12px 24px; border-radius: 50px;
        font-weight: 700; font-size: 16px; box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        transition: opacity 0.3s ease; pointer-events: none;
      `;
      document.body.appendChild(banner);
    }
    const colors = {
      success: "background: #10B981; color: #fff; border: 3px solid #065F46;",
      error: "background: #EF4444; color: #fff; border: 3px solid #7F1D1D;",
      info: "background: #1E293B; color: #FACC15; border: 3px solid #FACC15;"
    };
    banner.style.cssText += colors[type] || colors.info;
    banner.textContent = "🔔 " + message;
    banner.style.opacity = "1";
    clearTimeout(banner._timer);
    banner._timer = setTimeout(() => { banner.style.opacity = "0"; }, 3000);
  }

  // 3. BẢNG ĐIỀU KHIỂN NỔI ĐA HỒ SƠ (FLOATING ACCESSIBILITY DOCK)
  function renderAccessibilityDock(active) {
    let dock = document.getElementById("oops-a11y-dock");
    if (!active) {
      if (dock) dock.remove();
      return;
    }
    if (dock) return;

    dock = document.createElement("div");
    dock.id = "oops-a11y-dock";
    dock.setAttribute("role", "region");
    dock.setAttribute("aria-label", "Bảng điều khiển hỗ trợ tiếp cận");
    dock.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; z-index: 9999;
      background: #0F172A; color: #F8FAFC; border: 2px solid #FACC15;
      border-radius: 16px; padding: 14px; width: 290px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.4); font-family: system-ui, sans-serif;
    `;

    dock.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <strong style="color:#FACC15; font-size:14px;">♿ Hồ sơ Tiếp cận (Alt+A)</strong>
        <button id="oops-dock-close" aria-label="Đóng bảng điều khiển" style="background:none; border:none; color:#fff; cursor:pointer; font-size:16px;">✕</button>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:10px;">
        <button class="oops-prof-btn" data-prof="all" style="padding:6px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600;">Toàn diện</button>
        <button class="oops-prof-btn" data-prof="blind" style="padding:6px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600;">👁️ Khiếm thị</button>
        <button class="oops-prof-btn" data-prof="deaf" style="padding:6px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600;">👂 Khiếm thính</button>
        <button class="oops-prof-btn" data-prof="dyslexia" style="padding:6px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600;">📖 Khó đọc</button>
      </div>
      <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px; border-top:1px solid #334155; padding-top:8px;">
        <span>Tốc độ đọc: <b id="oops-rate-val">${ttsRate}x</b></span>
        <div>
          <button id="oops-rate-down" aria-label="Giảm tốc độ đọc" style="padding:2px 8px; border-radius:4px; cursor:pointer;">-</button>
          <button id="oops-rate-up" aria-label="Tăng tốc độ đọc" style="padding:2px 8px; border-radius:4px; cursor:pointer;">+</button>
        </div>
      </div>
    `;
    document.body.appendChild(dock);

    // Cập nhật trạng thái nút hồ sơ
    function updateProfileButtons() {
      dock.querySelectorAll(".oops-prof-btn").forEach(btn => {
        const isSelected = btn.dataset.prof === currentProfile;
        btn.style.background = isSelected ? "#FACC15" : "#1E293B";
        btn.style.color = isSelected ? "#0F172A" : "#F8FAFC";
        btn.style.border = isSelected ? "2px solid #fff" : "1px solid #475569";
      });
      document.body.dataset.a11yProfile = currentProfile;
    }
    updateProfileButtons();

    dock.querySelectorAll(".oops-prof-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        currentProfile = btn.dataset.prof;
        localStorage.setItem(PROFILE_KEY, currentProfile);
        updateProfileButtons();
        bindAutoScreenReader(true);
        const names = { all: "Toàn diện", blind: "Hỗ trợ khiếm thị", deaf: "Hỗ trợ khiếm thính", dyslexia: "Hỗ trợ khó đọc" };
        speakText("Đã chuyển sang chế độ " + names[currentProfile], "vi-VN");
        triggerVisualCue("Chế độ: " + names[currentProfile], "info");
      });
    });

    dock.querySelector("#oops-rate-up").addEventListener("click", () => {
      ttsRate = Math.min(2.0, +(ttsRate + 0.2).toFixed(1));
      localStorage.setItem(TTS_RATE_KEY, ttsRate);
      dock.querySelector("#oops-rate-val").textContent = ttsRate + "x";
      speakText("Tốc độ đọc " + ttsRate, "vi-VN");
    });

    dock.querySelector("#oops-rate-down").addEventListener("click", () => {
      ttsRate = Math.max(0.6, +(ttsRate - 0.2).toFixed(1));
      localStorage.setItem(TTS_RATE_KEY, ttsRate);
      dock.querySelector("#oops-rate-val").textContent = ttsRate + "x";
      speakText("Tốc độ đọc " + ttsRate, "vi-VN");
    });

    dock.querySelector("#oops-dock-close").addEventListener("click", () => dock.remove());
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

    const announcement = modeLabel(active) + (isVietnamese() ? " đã được kích hoạt." : " enabled.");
    status.textContent = announcement;

    bindAutoScreenReader(active);
    renderAccessibilityDock(active);
    if (active) {
      speakText(announcement, isVietnamese() ? "vi-VN" : "en-US");
      triggerVisualCue(announcement, "info");
    }

    document.dispatchEvent(new CustomEvent("oops:accessibility-changed", { detail: { enabled: active, profile: currentProfile } }));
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
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    const link = document.createElement("a");
link.className = "oops-skip-link";
link.href = "#" + main.id;
link.textContent = isVietnamese() ? "Bỏ qua đến nội dung chính" : "Skip to main content";
link.addEventListener("click", () => main.focus({ preventScroll: true }));
document.body.insertBefore(link, document.body.firstChild);
}
// 4. PHÍM TẮT TOÀN CỤC CHO NGƯỜI KHIẾM THỊ (ALT + A: BẬT/TẮT, ALT + S: ĐỌC LẠI)
function bindGlobalShortcuts() {
document.addEventListener("keydown", (e) => {
if (e.altKey && e.key.toLowerCase() === "a") {
e.preventDefault();
toggleMode();
}
if (e.altKey && e.key.toLowerCase() === "s" && loadMode()) {
e.preventDefault();
const focused = document.activeElement;
if (focused) handleElementFocus({ target: focused });
}
});
}
function init() {
applyMode(loadMode());
addSkipLink();
bindGlobalShortcuts();
const button = document.getElementById("modeBtn");
if (button && !button.dataset.accessibilityBound) {
button.dataset.accessibilityBound = "true";
button.addEventListener("click", toggleMode);
}
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
window.OopsAccessibility = {
applyMode, loadMode, toggleMode, setMode,
speakText, triggerVisualCue
};
})();

