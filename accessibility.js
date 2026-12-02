(function () {
  "use strict";
  const STORAGE_KEY = "oopsAccessibleMode";
  const TTS_RATE_KEY = "oopsTtsRate";
  let ttsRate = parseFloat(localStorage.getItem(TTS_RATE_KEY)) || 1.0;
  let cachedVoices = [];

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    cachedVoices = window.speechSynthesis.getVoices() || [];
  }
  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  // Chọn giọng bản ngữ chuẩn nhất trên máy (ưu tiên giọng Microsoft / Google tự nhiên)
  function pickBestVoice(langCode) {
    if (!cachedVoices.length) loadVoices();
    const target = langCode.toLowerCase();
    const matches = cachedVoices.filter(v => v.lang.toLowerCase().replace("_", "-").startsWith(target));
    if (!matches.length) return null;
    return (
      matches.find(v => /natural|online|google|hoaimy|namminh|an\b|aria|jenny/i.test(v.name)) ||
      matches[0]
    );
  }

  function isVietnameseText(str) {
    return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(str) ||
           /\b(và|của|là|trong|cho|với|các|bài|câu|học|tập|ngữ|pháp|từ|vựng|trang|chủ|chế|độ)\b/i.test(str);
  }

  // Tách câu song ngữ thành từng đoạn Việt - Anh riêng biệt để đọc không bị lớ
  function splitBilingualSegments(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    // Tách theo dấu ngoặc đơn hoặc dấu gạch ngang ngăn cách Anh - Việt
    const parts = clean.split(/(\([^)]+\)|[–—|·])/).map(s => s.trim()).filter(Boolean);
    const segments = [];

    parts.forEach(part => {
      if (/^[–—|·]$/.test(part)) return;
      const stripped = part.replace(/^\(|\)$/g, "").trim();
      if (!stripped) return;
      const lang = isVietnameseText(stripped) ? "vi-VN" : "en-US";
      if (segments.length && segments[segments.length - 1].lang === lang) {
        segments[segments.length - 1].text += ", " + stripped;
      } else {
        segments.push({ text: stripped, lang });
      }
    });
    return segments.length ? segments : [{ text: clean, lang: isVietnameseText(clean) ? "vi-VN" : "en-US" }];
  }

  function speakText(text, forceLang) {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();

    const segments = forceLang
      ? [{ text: String(text).trim(), lang: forceLang }]
      : splitBilingualSegments(text);

    segments.forEach(seg => {
      if (!seg.text) return;
      const utt = new SpeechSynthesisUtterance(seg.text);
      utt.lang = seg.lang;
      utt.rate = ttsRate;
      const voice = pickBestVoice(seg.lang.slice(0, 2));
      if (voice) utt.voice = voice;
      window.speechSynthesis.speak(utt);
    });
  }

  function loadMode() {
    try { return localStorage.getItem(STORAGE_KEY) === "true"; } catch (_) { return false; }
  }

  function isPageVi() {
    return (document.documentElement.lang || "").toLowerCase().startsWith("vi");
  }

  function modeLabel(enabled) {
    const vi = isPageVi();
    return enabled ? (vi ? "Chế độ thường" : "Normal Mode") : (vi ? "Chế độ tiếp cận" : "Accessible Mode");
  }

  function handleElementFocus(e) {
    const el = e.target;
    if (!el || el.closest("#oops-a11y-dock")) return;
    const textToRead = el.getAttribute("aria-label") || el.innerText || el.placeholder || el.alt;
    if (textToRead && textToRead.length < 300) {
      speakText(textToRead);
    }
  }

  function bindAutoScreenReader(active) {
    if (active) {
      document.addEventListener("focusin", handleElementFocus);
    } else {
      document.removeEventListener("focusin", handleElementFocus);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }
  }

  function renderDock(active) {
    let dock = document.getElementById("oops-a11y-dock");
    if (!active) { if (dock) dock.remove(); return; }
    if (dock) return;

    dock = document.createElement("div");
    dock.id = "oops-a11y-dock";
    dock.style.cssText = "position:fixed;bottom:18px;right:18px;z-index:9999;background:#0f172a;color:#fff;border:2px solid #facc15;border-radius:14px;padding:12px 14px;font-family:system-ui,sans-serif;font-size:13px;box-shadow:0 10px 28px rgba(0,0,0,.45)";
    dock.innerHTML =
      '<div style="font-weight:800;color:#facc15;margin-bottom:6px">♿ Hỗ trợ Thị lực (Alt+A)</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px">' +
        '<span>Tốc độ đọc: <b id="oops-rate-val">' + ttsRate + 'x</b></span>' +
        '<div>' +
          '<button id="oops-rate-down" type="button" style="padding:2px 9px;cursor:pointer;font-weight:700">-</button> ' +
          '<button id="oops-rate-up" type="button" style="padding:2px 9px;cursor:pointer;font-weight:700">+</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dock);

    dock.querySelector("#oops-rate-up").addEventListener("click", function () {
      ttsRate = Math.min(1.8, +(ttsRate + 0.1).toFixed(1));
      localStorage.setItem(TTS_RATE_KEY, ttsRate);
      dock.querySelector("#oops-rate-val").textContent = ttsRate + "x";
      speakText("Tốc độ đọc " + ttsRate, "vi-VN");
    });

    dock.querySelector("#oops-rate-down").addEventListener("click", function () {
      ttsRate = Math.max(0.6, +(ttsRate - 0.1).toFixed(1));
      localStorage.setItem(TTS_RATE_KEY, ttsRate);
      dock.querySelector("#oops-rate-val").textContent = ttsRate + "x";
      speakText("Tốc độ đọc " + ttsRate, "vi-VN");
    });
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
    }

    bindAutoScreenReader(active);
    renderDock(active);

    if (active) {
      speakText(isPageVi() ? "Đã bật chế độ tiếp cận." : "Accessible mode enabled.", isPageVi() ? "vi-VN" : "en-US");
    }
    document.dispatchEvent(new CustomEvent("oops:accessibility-changed", { detail: { enabled: active } }));
  }

  function setMode(enabled) {
    try { localStorage.setItem(STORAGE_KEY, String(Boolean(enabled))); } catch (_) {}
    applyMode(Boolean(enabled));
  }

  function toggleMode() { setMode(!loadMode()); }

  function init() {
    applyMode(loadMode());
    const button = document.getElementById("modeBtn");
    if (button && !button.dataset.accessibilityBound) {
      button.dataset.accessibilityBound = "true";
      button.addEventListener("click", toggleMode);
    }
    document.addEventListener("keydown", function (e) {
      if (e.altKey && e.key.toLowerCase() === "a") { e.preventDefault(); toggleMode(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.OopsAccessibility = { applyMode, loadMode, toggleMode, setMode, speakText };
})();
