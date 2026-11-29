(function () {
  "use strict";

  const STORAGE_KEY = "oopsProfileSettings";

  function loadSettings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
      return {};
    }
  }

  function isAccessibilityActive() {
    if (window.OopsAccessibility && typeof window.OopsAccessibility.loadMode === "function") {
      return window.OopsAccessibility.loadMode();
    }
    return localStorage.getItem("oopsAccessibleMode") === "true";
  }

  // Tính độ sáng màu (Relative Luminance) để tự chọn màu chữ đen hoặc trắng cho dễ đọc
  function getLuminance(hex) {
    const cleanHex = String(hex).trim().replace("#", "");
    if (cleanHex.length !== 6) return 0.5;
    const rgb = [0, 2, 4].map(idx => {
      const val = parseInt(cleanHex.slice(idx, idx + 2), 16) / 255;
      return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  // Hàm tính màu tối hơn 15% để làm hiệu ứng khi di chuột (hover)
  function darkenHex(hex, amount = 25) {
    const cleanHex = String(hex).trim().replace("#", "");
    if (cleanHex.length !== 6) return hex;
    const num = parseInt(cleanHex, 16);
    const r = Math.max(0, (num >> 16) - amount);
    const g = Math.max(0, ((num >> 8) & 0x00FF) - amount);
    const b = Math.max(0, (num & 0x0000FF) - amount);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function applySettings() {
    const settings = loadSettings();
    const root = document.documentElement;
    const a11yOn = isAccessibilityActive();

    // Nếu đang bật Accessible Mode -> Ép màu tương phản cao chuẩn WCAG AAA
    if (a11yOn) {
      document.body.style.backgroundImage = "none";
      const a11yPrimary = "#FACC15";
      const a11yText = "#0F172A";
      ["--primary", "--primary-color", "--accent", "--brand", "--main-color"].forEach(v => {
        root.style.setProperty(v, a11yPrimary);
      });
      ["--on-primary", "--primary-text", "--accent-text"].forEach(v => {
        root.style.setProperty(v, a11yText);
      });
      return;
    }

    // Áp dụng màu chủ đạo người dùng đã chọn cho tất cả các biến CSS phổ biến
    if (settings.primaryColor) {
      const color = settings.primaryColor;
      const hoverColor = darkenHex(color, 25);
      const lum = getLuminance(color);
      const contrastText = lum > 0.4 ? "#0F172A" : "#FFFFFF";

      ["--primary", "--primary-color", "--accent", "--accent-color", "--brand", "--main-color"].forEach(v => {
        root.style.setProperty(v, color);
      });
      ["--primary-hover", "--primary-dark", "--accent-hover"].forEach(v => {
        root.style.setProperty(v, hoverColor);
      });
      ["--on-primary", "--primary-text", "--accent-text"].forEach(v => {
        root.style.setProperty(v, contrastText);
      });
    } else {
      // Xóa override nếu người dùng đặt lại mặc định
      ["--primary", "--primary-color", "--accent", "--accent-color", "--brand", "--main-color",
       "--primary-hover", "--primary-dark", "--accent-hover", "--on-primary", "--primary-text", "--accent-text"
      ].forEach(v => root.style.removeProperty(v));
    }

    // Áp dụng hình nền
    if (settings.background) {
      document.body.style.backgroundImage = `url("${settings.background}")`;
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundPosition = "center";
      document.body.style.backgroundAttachment = "fixed";
      document.body.style.backgroundRepeat = "no-repeat";
    } else {
      document.body.style.backgroundImage = "";
    }
  }

  // Hàm hỗ trợ lưu nhanh màu từ trang Profile
  function saveSettings(newSettings) {
    const current = loadSettings();
    const updated = Object.assign({}, current, newSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    applySettings();
    return updated;
  }

  document.addEventListener("oops:accessibility-changed", applySettings);
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) applySettings();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applySettings);
  } else {
    applySettings();
  }

  window.OopsSettings = {
    loadSettings,
    saveSettings,
    applySettings
  };
})();
