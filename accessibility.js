(function () {
  "use strict";
  const MODE_KEY = "oopsAccessibleMode";
  const RATE_KEY = "oopsTtsRate";
  const FONT_KEY = "oopsA11yFont";
  const SPACE_KEY = "oopsA11ySpacing";
  const VOICE_KEY = "oopsA11yVoice";
  let rate = 1, fontScale = 1, spacing = 1;
  let hoverReadTimer = null;
  let lastHoverTarget = null;
  try {
    rate = Math.min(1.8, Math.max(0.6, parseFloat(localStorage.getItem(RATE_KEY)) || 1));
    fontScale = Math.min(1.5, Math.max(1, parseFloat(localStorage.getItem(FONT_KEY)) || 1));
    spacing = Math.min(1.5, Math.max(1, parseFloat(localStorage.getItem(SPACE_KEY)) || 1));
  } catch (_) {}
  const $ = id => document.getElementById(id);
  const uiVi = () => {
    try { return (localStorage.getItem("oopsLang") || document.documentElement.lang || "vi").toLowerCase().startsWith("vi"); }
    catch (_) { return (document.documentElement.lang || "vi").toLowerCase().startsWith("vi"); }
  };
  const t = (vi, en) => uiVi() ? vi : en;
  const label = on => on ? t("Chế độ thường", "Normal Mode") : t("Chế độ tiếp cận", "Accessible Mode");
  const getMode = () => { try { return localStorage.getItem(MODE_KEY) === "true"; } catch (_) { return false; } };
  const getVoices = () => ("speechSynthesis" in window ? window.speechSynthesis.getVoices() : []);
  const isVietnameseVoice = v => {
    const lang = String(v && v.lang || "").toLowerCase().replace(/_/g, "-");
    const name = String(v && v.name || "").toLowerCase();
    return lang === "vi" || lang.startsWith("vi-") ||
      /microsoft\s*an|vietnamese|tiếng việt/.test(name);
  };
  const voiceKey = () => { try { return localStorage.getItem(VOICE_KEY) || "auto-vi"; } catch (_) { return "auto-vi"; } };

  function ensureAssistiveStructure() {
    // Exam pages are standalone and may not include the site's shared mode toggle.
    if (!$("modeBtn") && !$("accessibilityToggle")) {
      const toggle = document.createElement("button");
      toggle.id = "modeBtn";
      toggle.type = "button";
      toggle.className = "oops-a11y-mode-toggle";
      toggle.textContent = label(getMode());
      toggle.setAttribute("aria-pressed", String(getMode()));
      toggle.setAttribute("aria-label", label(getMode()));
      document.body.appendChild(toggle);
    }
    const main = document.querySelector("main") || document.querySelector('[role="main"]');
    if (main) {
      if (!main.id) main.id = "main-content";
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      let skip = document.querySelector(".oops-skip-link");
      if (!skip) {
        skip = document.createElement("a");
        skip.className = "oops-skip-link";
        skip.href = "#" + main.id;
        skip.textContent = t("Bỏ qua điều hướng, đến nội dung chính", "Skip navigation, go to main content");
        document.body.insertBefore(skip, document.body.firstChild);
      } else skip.href = "#" + main.id;
      skip.addEventListener("click", () => setTimeout(() => main.focus(), 0));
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
    document.querySelectorAll("button, a, input, select, textarea").forEach(el => {
      if (!el.hasAttribute("aria-label") && !el.getAttribute("aria-labelledby")) {
        const title = el.getAttribute("title");
        const text = (el.innerText || el.value || "").trim();
        if (title && !text) el.setAttribute("aria-label", title);
      }
    });
  }
  function announce(message) { const live = $("oops-a11y-announcer"); if (live) live.textContent = message; }

  function voiceLabel(v) { return v.name + " — " + v.lang; }
  function refreshVoiceOptions() {
    const select = $("oops-voice-select");
    if (!select) return;
    const voices = getVoices();
    const saved = voiceKey();
    select.innerHTML = "";
    const auto = document.createElement("option");
    auto.value = "auto-vi";
    auto.textContent = t("Tự động — Theo ngôn ngữ", "Automatic — detect language");
    select.appendChild(auto);
    voices.forEach((v, i) => {
      const option = document.createElement("option");
      option.value = String(i);
      option.textContent = voiceLabel(v);
      select.appendChild(option);
    });
    select.value = saved;
    if (select.value !== saved) select.value = "auto-vi";
    const viVoice = voices.some(isVietnameseVoice);
    const note = $("oops-voice-note");
    if (note) {
      if (viVoice) {
        const v = voices.find(isVietnameseVoice);
        note.textContent = t("Đã nhận diện giọng tiếng Việt: " + v.name + ". Hãy chọn giọng này nếu chế độ tự động chưa đọc đúng.", "Vietnamese voice detected: " + v.name + ". Select it if automatic mode does not read correctly.");
      } else if (voices.length) {
        note.textContent = t("Chrome đã tải " + voices.length + " giọng đọc nhưng chưa cung cấp giọng tiếng Việt. Dù Windows có Microsoft An, trình duyệt hiện chưa nhận được giọng này.", "Chrome loaded " + voices.length + " voices but did not expose a Vietnamese voice. Windows may have Microsoft An installed, but the browser cannot currently access it.");
      } else {
        note.textContent = t("Chrome chưa trả về danh sách giọng đọc. Hãy tải lại trang; nếu vẫn trống, trình duyệt chưa kết nối được với dịch vụ đọc của Windows.", "Chrome has not returned any system voices. Reload the page; if the list remains empty, the browser is not exposing Windows speech voices.");
      }
      note.classList.toggle("is-warning", !viVoice);
    }
  }
  function normalizeLang(lang, text) {
    const value = String(lang || "").toLowerCase().replace(/_/g, "-");
    const sample = String(text || "");
    // Explicit language on an IELTS English passage always takes priority over
    // the Vietnamese language of the surrounding website.
    if (value.startsWith("en")) return value.startsWith("en-us") ? "en-US" : "en-GB";
    if (value.startsWith("vi")) return "vi-VN";
    const hasVietnameseMarks = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏọốồổỗộớờởỡợúùủụứừửữựýỳỷỹỵ]/i.test(sample);
    if (hasVietnameseMarks) return "vi-VN";
    return "en-GB";
  }
  function selectedVoice(lang, text) {
    const voices = getVoices(), key = voiceKey();
    const target = normalizeLang(lang, text).toLowerCase();
    const matches = voices.filter(v => String(v.lang || "").toLowerCase().replace(/_/g, "-").startsWith(target.slice(0, 2)));
    if (!matches.length) return null;
    // A manually selected voice is used only for matching-language content.
    // This prevents a saved Vietnamese voice from speaking English passages.
    if (key !== "auto-vi" && /^\d+$/.test(key)) {
      const chosen = voices[Number(key)];
      if (chosen && String(chosen.lang || "").toLowerCase().replace(/_/g, "-").startsWith(target.slice(0, 2))) return chosen;
    }
    if (target === "en-gb") return matches.find(v => /en[-_]gb/i.test(v.lang) && /microsoft.*(jenny|aria|guy|sara|david)|natural|online/i.test(v.name)) || matches.find(v => /en[-_]gb/i.test(v.lang)) || matches.find(v => /natural|online/i.test(v.name)) || matches[0];
    return matches.find(v => /microsoft.*(hoai.?my|an|nam)|natural|online/i.test(v.name)) || matches[0];
  }
  function splitSpeechText(text, maxLength = 260) {
    const sentences = String(text || "").replace(/\\s+/g, " ").trim().match(/[^.!?]+[.!?]*/g) || [String(text || "")];
    const chunks = [];
    let current = "";
    sentences.forEach(sentence => {
      const part = sentence.trim();
      if (!part) return;
      if ((current + " " + part).trim().length <= maxLength) current = (current + " " + part).trim();
      else {
        if (current) chunks.push(current);
        if (part.length <= maxLength) current = part;
        else {
          // Keep complete words together when a sentence exceeds the speech chunk limit.
          let remaining = part;
          while (remaining.length > maxLength) {
            let cut = remaining.lastIndexOf(" ", maxLength);
            if (cut < Math.floor(maxLength * 0.55)) cut = remaining.indexOf(" ", maxLength);
            if (cut < 0) break;
            chunks.push(remaining.slice(0, cut).trim());
            remaining = remaining.slice(cut + 1).trim();
          }
          current = remaining;
        }
      }
    });
    if (current) chunks.push(current);
    return chunks;
  }
  function speakSequence(items, lang) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      announce(t("Trình duyệt không hỗ trợ đọc văn bản.", "This browser does not support text-to-speech."));
      return;
    }
    const clean = items.map(x => String(x || "").trim()).filter(Boolean);
    const text = clean.join(" ");
    if (!text) {
      announce(t("Không tìm thấy nội dung để đọc.", "No readable passage text was found."));
      return;
    }
    const targetLang = normalizeLang(lang, text);
    const voice = selectedVoice(targetLang, text);
    // Never let an English passage silently fall back to the browser's default
    // Vietnamese voice. Wait briefly for Chrome's voice list, then fail clearly.
    if (targetLang.startsWith("en") && !voice) {
      const available = getVoices();
      if (!available.length && !window.__oopsVoiceRetry) {
        window.__oopsVoiceRetry = true;
        window.speechSynthesis.onvoiceschanged = () => {
          window.__oopsVoiceRetry = false;
          speakSequence(clean, lang || "en-GB");
        };
        window.setTimeout(() => {
          if (window.__oopsVoiceRetry) {
            window.__oopsVoiceRetry = false;
            announce(t("Không tìm thấy giọng đọc tiếng Anh. Hãy cài giọng English (United Kingdom) trong Windows rồi tải lại trang.", "No English voice is available. Install an English (United Kingdom) voice in Windows, then reload this page."));
          }
        }, 1800);
        return;
      }
      announce(t("Không tìm thấy giọng đọc tiếng Anh. Hãy cài giọng English (United Kingdom) trong Windows và chọn giọng en-GB trong bảng hỗ trợ.", "No English voice is available. Install an English (United Kingdom) voice in Windows and select an en-GB voice in Accessibility settings."));
      return;
    }
    const chunks = clean.flatMap(item => splitSpeechText(item));
    window.speechSynthesis.cancel();
    let index = 0;
    const playNext = () => {
      if (index >= chunks.length) {
        announce(t("Đã đọc xong nội dung.", "Finished reading."));
        return;
      }
      const utterance = new SpeechSynthesisUtterance(chunks[index++]);
      utterance.lang = targetLang;
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.onstart = () => announce(t("Đang đọc nội dung.", "Reading passage."));
      utterance.onerror = event => announce(t("Lỗi đọc: " + event.error + ". Hãy kiểm tra giọng đọc trong cài đặt Windows.", "Speech error: " + event.error + ". Check Windows speech settings."));
      utterance.onend = playNext;
      window.speechSynthesis.speak(utterance);
    };
    // Chrome may discard speech queued immediately after cancel(); wait briefly and resume.
    window.setTimeout(() => {
      window.speechSynthesis.resume();
      playNext();
    }, 100);
  }
  function speak(text, lang) {
    speakSequence([String(text || "").slice(0, 20000)], lang);
  }
  function extractReadingPassages(source) {
    const raw = String(source.innerText || source.textContent || "").replace(/\r/g, "");
    const lines = raw.split("\n");
    const starts = [];
    lines.forEach((line, index) => {
      const match = line.trim().match(/^PASSAGE\s*([1-3])\s*:?[\s]*$/i);
      if (match) starts.push({ number: Number(match[1]), line: index });
    });
    const passages = [];
    starts.forEach((item, idx) => {
      const nextStart = starts[idx + 1]?.line ?? lines.length;
      let end = nextStart;
      for (let i = item.line + 1; i < nextStart; i++) {
        if (/^\s*Questions?\s+\d+/i.test(lines[i].trim())) { end = i; break; }
      }
      let segment = lines.slice(item.line + 1, end).join("\n");
      segment = segment.replace(/^\s*Read the text and answer questions[^\n]*\n?/i, "");
      const blocks = segment.split(/\n\s*\n+/).map(block =>
        block.split("\n").map(line => line.trim()).filter(Boolean).join(" ")
      ).filter(Boolean);
      // Skip the passage title and subtitle; the article body starts with a
      // substantial prose block. Remove answer-gap labels and footnote markers.
      const firstBody = blocks.findIndex(block => block.length >= 150);
      if (firstBody < 0) return;
      const bodyBlocks = blocks.slice(firstBody).filter(block =>
        !/^Questions?\s+\d+/i.test(block) &&
        !/^Choose (TRUE|NO|ONE|TWO|THREE|the)/i.test(block) &&
        !/^\d+\s*[.…_]+$/.test(block) &&
        !/^-{8,}$/.test(block) &&
        !/^\*\s*[A-Za-z]+\s*:/i.test(block)
      );
      // Some extracted PDFs insert blank lines in the middle of a sentence.
      // Rejoin those fragments when the next block starts with a lowercase word.
      const paragraphs = [];
      bodyBlocks.forEach(block => {
        if (paragraphs.length && /^[a-z]/.test(block)) {
          paragraphs[paragraphs.length - 1] += " " + block;
        } else {
          paragraphs.push(block);
        }
      });
      if (paragraphs.length) passages.push({ number: item.number, paragraphs });
    });
    return passages;
  }
  function installPassageTools(root) {
    const candidates = (root || document).matches?.(".source") ? [root] : Array.from((root || document).querySelectorAll(".source"));
    candidates.forEach(source => {
      if (source.dataset.oopsPassageTools) return;
      const passages = extractReadingPassages(source);
      if (!passages.length) return;
      source.dataset.oopsPassageTools = "true";
      let passageIndex = 0;
      let paragraphIndex = 0;
      const tools = document.createElement("section");
      tools.className = "oops-passage-tools";
      tools.setAttribute("role", "group");
      tools.setAttribute("aria-label", t("Công cụ nghe bài đọc IELTS", "IELTS reading audio controls"));
      const title = document.createElement("strong");
      title.className = "oops-passage-title";
      const passageSelect = document.createElement("select");
      passageSelect.setAttribute("aria-label", t("Chọn bài đọc", "Choose passage"));
      passages.forEach((passage, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = t("Bài đọc ", "Passage ") + passage.number;
        passageSelect.appendChild(option);
      });
      const makeButton = (vi, en, action, primary=false) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = t(vi, en);
        button.style.cssText = "min-height:42px;padding:9px 14px;border:2px solid #07564c;border-radius:9px;background:"+(primary?"#07564c":"#fff")+";color:"+(primary?"#fff":"#064b43")+";font:700 14px/1.3 inherit;cursor:pointer;";
        button.addEventListener("click", action);
        return button;
      };
      const full = makeButton("Nghe toàn bài đọc","Read full passage", () => {
        const passage = passages[passageIndex];
        speak(passage.paragraphs.join(" "), "en-GB");
      }, true);
      const previous = makeButton("← Đoạn trước","← Previous paragraph", () => moveParagraph(-1));
      const readCurrent = makeButton("Nghe đoạn này","Read this paragraph", readParagraph);
      const next = makeButton("Đoạn tiếp →","Next paragraph →", () => moveParagraph(1));
      const stop = makeButton("Dừng","Stop", stopReading);
      const status = document.createElement("span");
      status.className = "oops-paragraph-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      function updateStatus() {
        const passage = passages[passageIndex];
        title.textContent = t("Luyện nghe bài đọc IELTS","IELTS passage reader");
        status.textContent = t("Bài ", "Passage ") + passage.number + " · " +
          t("Đoạn ", "Paragraph ") + (paragraphIndex + 1) + t(" / ", " of ") + passage.paragraphs.length;
        previous.disabled = paragraphIndex === 0;
        next.disabled = paragraphIndex >= passage.paragraphs.length - 1;
      }
      function readParagraph() {
        const passage = passages[passageIndex];
        const text = passage.paragraphs[paragraphIndex];
        if (!text) return;
        speak(text, "en-GB");
        updateStatus();
        announce(t("Đang đọc bài ", "Reading passage ") + passage.number +
          t(", đoạn ", ", paragraph ") + (paragraphIndex + 1));
      }
      function moveParagraph(delta) {
        const passage = passages[passageIndex];
        const target = Math.max(0, Math.min(passage.paragraphs.length - 1, paragraphIndex + delta));
        if (target === paragraphIndex) return;
        paragraphIndex = target;
        updateStatus();
        readParagraph();
      }
      passageSelect.addEventListener("change", () => {
        stopReading();
        passageIndex = Number(passageSelect.value) || 0;
        paragraphIndex = 0;
        updateStatus();
      });
      tools.append(title, passageSelect, full, previous, readCurrent, next, stop, status);
      source.parentNode.insertBefore(tools, source);
      updateStatus();
    });
  }
  function readMain() {
    if (!getMode()) return;
    const main = document.querySelector("main") || document.querySelector('[role="main"]');
    if (!main) return;
    const first = main.querySelector("h1,h2,h3,p,[role='heading']");
    if (first) readTarget(first);
  }
  function textForTarget(el) {
    if (!el || el.closest("#oops-a11y-dock") || el.closest(".oops-skip-link")) return "";
    const tag = el.tagName;
    if (/^(SCRIPT|STYLE|NOSCRIPT|SVG|PATH|OPTION)$/.test(tag)) return "";
    if (el.getAttribute("aria-hidden") === "true" || el.closest("[aria-hidden='true']")) return "";
    const labelled = () => {
      if (el.labels && el.labels.length) return Array.from(el.labels).map(x => x.innerText).join(" ");
      const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
      if (ids.length) return ids.map(id => $(id)?.innerText || "").join(" ");
      return el.getAttribute("aria-label") || "";
    };
    let value = "";
    if (tag === "IMG") value = el.getAttribute("alt") || "";
    else if (tag === "INPUT") {
      const type = (el.type || "text").toLowerCase();
      if (["hidden","submit","reset","button","image","file"].includes(type)) return el.value || el.getAttribute("aria-label") || "";
      value = labelled() || el.getAttribute("placeholder") || el.getAttribute("title") || t("Ô nhập liệu", "Input field");
      if (["checkbox","radio"].includes(type)) value += el.checked ? t(", đã chọn", ", checked") : t(", chưa chọn", ", not checked");
      else if (el.value) value += t(", nội dung hiện tại: ", ", current value: ") + el.value;
    } else if (tag === "TEXTAREA") {
      value = labelled() || el.getAttribute("placeholder") || t("Vùng nhập văn bản", "Text area");
      if (el.value) value += t(", nội dung hiện tại: ", ", current value: ") + el.value;
    } else if (tag === "SELECT") {
      const selected = el.options?.[el.selectedIndex]?.text || "";
      value = (labelled() || t("Danh sách lựa chọn", "Selection list")) + (selected ? t(", đang chọn: ", ", selected: ") + selected : "");
    } else value = (el.matches && el.matches(".passage,.reading-passage,[data-reading-passage]")) ? (el.innerText || el.textContent || "") : (el.getAttribute("aria-label") || el.innerText || el.textContent || "");
    return String(value).replace(/\s+/g, " ").trim().slice(0, 3000);
  }
  function readTarget(el) {
    if (!getMode()) return;
    const value = textForTarget(el);
    if (!value) return;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const englishPassage = el.closest(".passage,.reading-passage,[data-reading-passage]");
    if (englishPassage && !/[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏọốồổỗộớờởỡợúùụứừửựýỳỷỹỵ]/i.test(value)) {
      englishPassage.setAttribute("lang", "en-GB");
    }
    const localLang = el.closest("[lang]")?.getAttribute("lang") || el.lang || "";
    const lang = localLang && el.closest("[lang]") !== document.documentElement ? localLang : (englishPassage ? "en-GB" : "");
    speak(value, lang);
  }
  function targetFromEvent(target) {
    if (!(target instanceof Element)) return null;
    return target.closest("h1,h2,h3,h4,h5,h6,p,li,dt,dd,th,td,blockquote,summary,label,button,a,img,input,textarea,select,[role='heading'],[role='button'],[role='option'],[role='radio'],.passage,.reading-passage,.question,.exam-review,.review-row,[role='checkbox'],[data-speech]");
  }
  function sentenceAtPointer(event) {
    if (!document.caretPositionFromPoint && !document.caretRangeFromPoint) return null;
    let node = null, offset = 0;
    try {
      if (document.caretPositionFromPoint) {
        const pos = document.caretPositionFromPoint(event.clientX, event.clientY);
        node = pos && pos.offsetNode; offset = pos ? pos.offset : 0;
      } else {
        const range = document.caretRangeFromPoint(event.clientX, event.clientY);
        node = range && range.startContainer; offset = range ? range.startOffset : 0;
      }
    } catch (_) { return null; }
    if (!node || node.nodeType !== Node.TEXT_NODE) return null;
    const host = node.parentElement?.closest(".source,.passage,.reading-passage,[data-reading-passage]");
    if (!host) return null;
    const raw = node.nodeValue || "";
    if (!raw.trim()) return null;
    // Read the sentence under the pointer, not the entire Reading source block.
    let start = Math.max(raw.lastIndexOf(".", offset - 1), raw.lastIndexOf("?", offset - 1), raw.lastIndexOf("!", offset - 1),
      raw.lastIndexOf("\\n", offset - 1), raw.lastIndexOf("\\r", offset - 1)) + 1;
    let ends = [raw.indexOf(".", offset), raw.indexOf("?", offset), raw.indexOf("!", offset), raw.indexOf("\\n", offset), raw.indexOf("\\r", offset)].filter(i => i >= 0);
    let end = ends.length ? Math.min(...ends) + 1 : raw.length;
    let sentence = raw.slice(start, end).replace(/\\s+/g, " ").trim();
    if (sentence.length < 12) {
      // Very short headings/labels should be read as the nearest text line.
      const lineStart = Math.max(raw.lastIndexOf("\\n", offset - 1), raw.lastIndexOf("\\r", offset - 1)) + 1;
      const lineEnds = [raw.indexOf("\\n", offset), raw.indexOf("\\r", offset)].filter(i => i >= 0);
      const lineEnd = lineEnds.length ? Math.min(...lineEnds) : raw.length;
      sentence = raw.slice(lineStart, lineEnd).replace(/\\s+/g, " ").trim();
    }
    return sentence ? { text: sentence, host } : null;
  }
  function bindHoverReading() {
    // In long IELTS source panels, track the exact sentence under the pointer.
    let lastPointerSentence = "";
    document.addEventListener("pointermove", event => {
      if (!getMode() || (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
      const hit = sentenceAtPointer(event);
      if (!hit || hit.text === lastPointerSentence) return;
      lastPointerSentence = hit.text;
      if (hoverReadTimer) clearTimeout(hoverReadTimer);
      hoverReadTimer = setTimeout(() => {
        if (!getMode()) return;
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        speak(hit.text, hit.host.getAttribute("lang") || "en-GB");
      }, 450);
    });
    document.addEventListener("pointerover", event => {
      if (!getMode() || (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
      if (event.target instanceof Element && event.target.closest(".source")) return;
      const el = targetFromEvent(event.target);
      if (!el || el === lastHoverTarget || (event.relatedTarget instanceof Node && el.contains(event.relatedTarget))) return;
      lastHoverTarget = el;
      if (hoverReadTimer) clearTimeout(hoverReadTimer);
      hoverReadTimer = setTimeout(() => readTarget(el), 180);
    });
    document.addEventListener("pointerout", event => {
      const next = targetFromEvent(event.relatedTarget);
      if (!next || next !== lastHoverTarget) {
        if (hoverReadTimer) { clearTimeout(hoverReadTimer); hoverReadTimer = null; }
      }
    });
    document.addEventListener("focusin", event => {
      if (!getMode()) return;
      const el = targetFromEvent(event.target) || event.target;
      if (el && !el.closest?.("#oops-a11y-dock")) readTarget(el);
    });
    document.addEventListener("change", event => {
      if (!getMode()) return;
      const el = targetFromEvent(event.target);
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) {
        const value = textForTarget(el);
        if (value) speak(value, el.closest("[lang]") && el.closest("[lang]") !== document.documentElement ? el.closest("[lang]").getAttribute("lang") : (el.lang || ""));
      }
    });
  }
  function stopReading() {
    if (hoverReadTimer) { clearTimeout(hoverReadTimer); hoverReadTimer = null; }
    lastHoverTarget = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    announce(t("Đã dừng đọc.", "Reading stopped."));
  }
  function changeRate(delta) {
    rate = Math.min(1.8, Math.max(0.6, +(rate + delta).toFixed(1)));
    try { localStorage.setItem(RATE_KEY, String(rate)); } catch (_) {}
    const value = $("oops-rate-val"); if (value) value.textContent = rate.toFixed(1) + "×";
    announce(t("Tốc độ đọc ", "Reading speed ") + rate.toFixed(1));
  }
  function setFontScale(value) {
    fontScale = Math.min(1.5, Math.max(1, value));
    document.documentElement.style.setProperty("--oops-a11y-font-scale", String(fontScale));
    try { localStorage.setItem(FONT_KEY, String(fontScale)); } catch (_) {}
    const valueEl = $("oops-font-val"); if (valueEl) valueEl.textContent = Math.round(fontScale * 100) + "%";
    announce(t("Cỡ chữ ", "Text size ") + Math.round(fontScale * 100) + "%");
  }
  function setSpacing(value) {
    spacing = value >= 1.4 ? 1.5 : 1;
    document.documentElement.style.setProperty("--oops-a11y-line-scale", String(spacing));
    try { localStorage.setItem(SPACE_KEY, String(spacing)); } catch (_) {}
    const valueEl = $("oops-space-val"); if (valueEl) valueEl.textContent = spacing > 1 ? t("Rộng", "Wide") : t("Chuẩn", "Normal");
    announce(t("Khoảng cách dòng ", "Line spacing ") + (spacing > 1 ? t("rộng", "wide") : t("chuẩn", "normal")));
  }
  function renderDock(active) {
    let dock = $("oops-a11y-dock");
    if (!active) { if (dock) dock.remove(); stopReading(); return; }
    if (dock) { refreshVoiceOptions(); return; }
    dock = document.createElement("section");
    dock.id = "oops-a11y-dock";
    dock.setAttribute("aria-label", t("Bảng công cụ hỗ trợ tiếp cận", "Accessibility control panel"));
    dock.classList.add("is-collapsed");
    dock.innerHTML =
      '<div class="oops-a11y-heading"><div class="oops-a11y-heading-copy"><strong class="oops-a11y-title">' + t("Hỗ trợ tiếp cận", "Accessibility") + '</strong><span class="oops-a11y-hint">' + t("Rê chuột hoặc nhấn Tab để nghe", "Hover or press Tab to listen") + '</span></div><button type="button" id="oops-a11y-expand" class="oops-a11y-expand" aria-expanded="false">' + t("Mở", "Open") + ' +</button></div>' +
      '<div class="oops-a11y-content"><div class="oops-a11y-group"><span class="oops-a11y-label">' + t("Đọc nội dung", "Read aloud") + '</span><div class="oops-a11y-controls">' +
      '<button type="button" id="oops-test-voice">' + t("Thử giọng Việt", "Test Vietnamese") + '</button><button type="button" id="oops-test-english">' + t("Thử giọng Anh-Anh", "Test British English") + '</button><button type="button" id="oops-stop-reading">' + t("■ Dừng", "■ Stop") + '</button>' +
      '<button type="button" id="oops-rate-down" aria-label="' + t("Giảm tốc độ đọc", "Decrease reading speed") + '">−</button><span id="oops-rate-val" aria-live="polite">' + rate.toFixed(1) + '×</span><button type="button" id="oops-rate-up" aria-label="' + t("Tăng tốc độ đọc", "Increase reading speed") + '">+</button></div>' +
      '<label class="oops-a11y-voice-label" for="oops-voice-select">' + t("Giọng đọc", "Voice") + '</label><select id="oops-voice-select" aria-describedby="oops-voice-note"></select><p id="oops-voice-note" class="oops-a11y-note"></p></div>' +
      '<div class="oops-a11y-group"><span class="oops-a11y-label">' + t("Hiển thị", "Display") + '</span><div class="oops-a11y-controls">' +
      '<button type="button" id="oops-font-down">A−</button><span id="oops-font-val">' + Math.round(fontScale * 100) + '%</span><button type="button" id="oops-font-up">A+</button>' +
      '<button type="button" id="oops-space-toggle">' + t("Giãn dòng", "Line spacing") + '</button><span id="oops-space-val">' + (spacing > 1 ? t("Rộng", "Wide") : t("Chuẩn", "Normal")) + '</span>' +
      '<button type="button" id="oops-underline-toggle" aria-pressed="false">' + t("Gạch chân liên kết", "Underline links") + '</button><button type="button" id="oops-a11y-reset">' + t("Đặt lại", "Reset") + '</button></div></div></div>';
    document.body.appendChild(dock);
    $("oops-a11y-expand").addEventListener("click", e => {
      const expanded = dock.classList.toggle("is-collapsed") === false;
      e.currentTarget.setAttribute("aria-expanded", String(expanded));
      e.currentTarget.textContent = expanded ? t("Thu gọn", "Close") + " −" : t("Mở", "Open") + " +";
    });
    $("oops-test-voice").addEventListener("click", () => speak("Xin chào! Đây là giọng đọc tiếng Việt của Oops. Bạn có thể điều chỉnh tốc độ đọc trong bảng công cụ tiếp cận.", "vi-VN"));
    $("oops-test-english").addEventListener("click", () => speak("Welcome to Oops! Learn English step by step, improve your pronunciation, and make progress every day.", "en-GB"));
    $("oops-stop-reading").addEventListener("click", stopReading);
    $("oops-rate-up").addEventListener("click", () => changeRate(.1));
    $("oops-rate-down").addEventListener("click", () => changeRate(-.1));
    $("oops-font-up").addEventListener("click", () => setFontScale(fontScale + .1));
    $("oops-font-down").addEventListener("click", () => setFontScale(fontScale - .1));
    $("oops-space-toggle").addEventListener("click", () => setSpacing(spacing > 1 ? 1 : 1.5));
    $("oops-underline-toggle").addEventListener("click", e => {
      const on = !document.body.classList.contains("oops-links-underlined");
      document.body.classList.toggle("oops-links-underlined", on);
      e.currentTarget.setAttribute("aria-pressed", String(on));
      announce(on ? t("Đã bật gạch chân liên kết.", "Link underlining enabled.") : t("Đã tắt gạch chân liên kết.", "Link underlining disabled."));
    });
    $("oops-a11y-reset").addEventListener("click", () => {
      setFontScale(1); setSpacing(1);
      document.body.classList.remove("oops-links-underlined");
      const b = $("oops-underline-toggle"); if (b) b.setAttribute("aria-pressed", "false");
      announce(t("Đã đặt lại tùy chọn hiển thị.", "Display preferences reset."));
    });
    $("oops-voice-select").addEventListener("change", e => {
      try { localStorage.setItem(VOICE_KEY, e.target.value); } catch (_) {}
      const v = selectedVoice("en-US", "English voice test");
      announce(v ? t("Đã chọn giọng ", "Selected voice ") + v.name : t("Đã chuyển sang tự động chọn giọng theo ngôn ngữ.", "Automatic language-based voice selection enabled."));
    });
    setFontScale(fontScale); setSpacing(spacing); refreshVoiceOptions();
  }
  function applyMode(enabled) {
    const active = Boolean(enabled);
    if (!document.body) return;
    document.body.classList.toggle("accessible", active);
    document.body.dataset.accessibleMode = active ? "on" : "off";
    document.documentElement.classList.toggle("accessible-mode", active);
    ["modeBtn", "accessibilityToggle"].forEach(id => {
      const control = $(id); if (!control) return;
      control.setAttribute(control.getAttribute("role") === "switch" ? "aria-checked" : "aria-pressed", String(active));
      if (id === "modeBtn") { control.setAttribute("aria-label", label(active)); control.textContent = label(active); }
    });
    renderDock(active);
    if (!active) stopReading();
    announce(active ? t("Đã bật chế độ tiếp cận. Di chuột hoặc dùng phím Tab đến nội dung để nghe đọc.", "Accessible mode enabled. Hover over content or use Tab to hear it read.") : t("Đã tắt chế độ tiếp cận.", "Accessible mode disabled."));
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
    installPassageTools(document);
    const passageObserver = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType === 1) installPassageTools(node);
    })));
    passageObserver.observe(document.body, { childList: true, subtree: true });
    bindHoverReading();
    setFontScale(fontScale); setSpacing(spacing);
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
    if ("speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", refreshVoiceOptions);
      refreshVoiceOptions();
      let attempts = 0;
      const retryVoices = () => {
        if (getVoices().length || attempts++ >= 8) return;
        setTimeout(() => { refreshVoiceOptions(); retryVoices(); }, 500);
      };
      retryVoices();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.OopsAccessibility = { applyMode, loadMode: getMode, toggleMode, setMode, speakText: speak, stopReading, readMain };
})();