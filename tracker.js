/* Oops! Learning Streak, Progress & Adaptive Error-Driven Spaced Repetition Tracker */

(function () {
  "use strict";

  const STORAGE_KEY = "oopsStreakData";
  const QUIZ_STORAGE_KEY = "oopsQuizResults";
  const MISTAKE_STORAGE_KEY = "oopsMistakeBank"; // Kho lưu trữ lỗi sai theo thuật toán SM-2

  function todayKey() {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");
  }

  function shiftDate(date, amount) {
    const d = new Date(date + "T12:00:00");
    d.setDate(d.getDate() + amount);

    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        studyDates: Array.isArray(data.studyDates)
          ? [...new Set(data.studyDates)].sort()
          : []
      };
    } catch {
      return { studyDates: [] };
    }
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent("oopsStreakUpdated", { detail: getData() }));
  }

  function recordStudyDay() {
    const data = load();
    const today = todayKey();

    if (!data.studyDates.includes(today)) {
      data.studyDates.push(today);
      data.studyDates.sort();
      save(data);
    }

    return getData();
  }

  function recordActivity() {
    return recordStudyDay();
  }

  function getData() {
    const data = load();
    const today = todayKey();
    const yesterday = shiftDate(today, -1);

    let streak = 0;
    let checkDate = data.studyDates.includes(today) ? today : yesterday;

    while (data.studyDates.includes(checkDate)) {
      streak++;
      checkDate = shiftDate(checkDate, -1);
    }

    let longestStreak = 0;
    let currentRun = 0;
    let previousDate = null;

    for (const date of data.studyDates) {
      if (previousDate && date === shiftDate(previousDate, 1)) {
        currentRun++;
      } else {
        currentRun = 1;
      }
      longestStreak = Math.max(longestStreak, currentRun);
      previousDate = date;
    }

    return {
      streak,
      longestStreak,
      studyDays: data.studyDates.length,
      studyDates: data.studyDates,
      studiedToday: data.studyDates.includes(today),
      today
    };
  }

  function loadQuizResults() {
    try {
      const results = JSON.parse(localStorage.getItem(QUIZ_STORAGE_KEY) || "[]");
      return Array.isArray(results) ? results : [];
    } catch {
      return [];
    }
  }

  function recordQuizResult(score, total, activity) {
    const safeScore = Number(score);
    const safeTotal = Number(total);

    if (
      !Number.isFinite(safeScore) ||
      !Number.isFinite(safeTotal) ||
      safeTotal <= 0 ||
      safeScore < 0 ||
      safeScore > safeTotal
    ) {
      return null;
    }

    const results = loadQuizResults();
    const result = {
      activity: activity || "Vocabulary",
      score: safeScore,
      total: safeTotal,
      percentage: Math.round((safeScore / safeTotal) * 100),
      date: todayKey(),
      completedAt: new Date().toISOString()
    };

    results.push(result);
    localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(results));

    recordStudyDay();

    // Tích hợp phản hồi đa phương thức (Accessibility) khi hoàn thành bài
    if (window.OopsAccessibility && window.OopsAccessibility.loadMode()) {
      const msg = `Hoàn thành ${result.activity}: ${safeScore}/${safeTotal} điểm (${result.percentage}%)`;
      window.OopsAccessibility.triggerVisualCue(msg, result.percentage >= 70 ? "success" : "info");
    }

    window.dispatchEvent(new CustomEvent("oopsQuizUpdated", { detail: getQuizStats() }));
    return result;
  }

  function getQuizStats() {
    const results = loadQuizResults();
    const totalTests = results.length;
    const totalCorrect = results.reduce((sum, item) => sum + item.score, 0);
    const totalQuestions = results.reduce((sum, item) => sum + item.total, 0);

    return {
      totalTests,
      totalCorrect,
      totalQuestions,
      averagePercentage: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
      results
    };
  }

  // ============================================================================
  // THUẬT TOÁN LẶP LẠI NGẮT QUÃNG TỪ LỖI SAI (ADAPTIVE ERROR-DRIVEN SM-2)
  // ============================================================================

  function loadMistakes() {
    try {
      const data = JSON.parse(localStorage.getItem(MISTAKE_STORAGE_KEY) || "{}");
      return typeof data === "object" && data !== null ? data : {};
    } catch {
      return {};
    }
  }

  function saveMistakes(bank) {
    localStorage.setItem(MISTAKE_STORAGE_KEY, JSON.stringify(bank));
    window.dispatchEvent(new CustomEvent("oopsMistakesUpdated", { detail: getDueMistakes() }));
  }

  /**
   * Ghi nhận một câu trả lời sai và tính toán lịch ôn tập tiếp theo
   * @param {string} itemId - Mã định danh từ vựng hoặc câu hỏi ngữ pháp
   * @param {string} category - Nhóm kiến thức ('Vocabulary', 'Grammar', 'IELTS')
   * @param {string} prompt - Nội dung câu hỏi / từ vựng
   * @param {string} userAnswer - Đáp án sai của học sinh
   * @param {string} correctAnswer - Đáp án đúng
   */
  function recordMistake(itemId, category, prompt, userAnswer, correctAnswer) {
    if (!itemId) return null;
    const bank = loadMistakes();
    const today = todayKey();
    const existing = bank[itemId];

    // Công thức điều chỉnh hệ số dễ (Ease Factor - EF) theo chuẩn SM-2
    const prevEF = existing ? existing.easeFactor : 2.5;
    const newEF = Math.max(1.3, +(prevEF - 0.2).toFixed(2));
    const errorCount = existing ? existing.errorCount + 1 : 1;

    // Lỗi sai mới hoặc lặp lại sẽ được lên lịch ôn ngay hôm nay (interval = 0)
    bank[itemId] = {
      id: itemId,
      category: category || "General",
      prompt: prompt || itemId,
      userAnswer: userAnswer || "",
      correctAnswer: correctAnswer || "",
      errorCount,
      repetitions: 0,
      easeFactor: newEF,
      interval: 0,
      nextReviewDate: today,
      lastMistakeAt: new Date().toISOString()
    };

    saveMistakes(bank);
    return bank[itemId];
  }

  /**
   * Cập nhật trạng thái khi học sinh ôn tập lại câu đã sai
   * @param {string} itemId - Mã định danh câu hỏi
   * @param {number} quality - Mức độ nhớ (0: Quên hoàn toàn, 3: Nhớ khó khăn, 5: Nhớ chính xác)
   */
  function reviewMistake(itemId, quality = 5) {
    const bank = loadMistakes();
    const item = bank[itemId];
    if (!item) return null;

    const today = todayKey();
    if (quality < 3) {
      // Trả lời sai tiếp -> reset chuỗi lặp lại, giảm EF
      item.repetitions = 0;
      item.interval = 1;
      item.easeFactor = Math.max(1.3, +(item.easeFactor - 0.2).toFixed(2));
    } else {
      // Trả lời đúng -> tăng khoảng cách ngày ôn tập theo công thức SM-2
      if (item.repetitions === 0) item.interval = 1;
      else if (item.repetitions === 1) item.interval = 6;
      else item.interval = Math.round(item.interval * item.easeFactor);

      item.repetitions += 1;
      item.easeFactor = Math.max(
        1.3,
        +(item.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2)
      );
    }

    item.nextReviewDate = shiftDate(today, item.interval);
    bank[itemId] = item;
    saveMistakes(bank);
    return item;
  }

  /**
   * Lấy danh sách các lỗi sai đến hạn cần ôn tập hôm nay (sắp xếp theo mức độ ưu tiên)
   */
  function getDueMistakes() {
    const bank = loadMistakes();
    const today = todayKey();
    const allItems = Object.values(bank);

    const dueItems = allItems
      .filter(item => item.nextReviewDate <= today)
      .sort((a, b) => {
        // Ưu tiên câu sai nhiều lần hơn và có hệ số dễ (EF) thấp hơn
        if (b.errorCount !== a.errorCount) return b.errorCount - a.errorCount;
        return a.easeFactor - b.easeFactor;
      });

    return {
      totalTrackedMistakes: allItems.length,
      dueCount: dueItems.length,
      dueItems
    };
  }

  function resetData() {
    save({ studyDates: [] });
    localStorage.removeItem(MISTAKE_STORAGE_KEY);
    return getData();
  }

  window.addEventListener("oops:activity-completed", recordActivity);

  document.addEventListener("submit", () => recordActivity(), true);
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const label = (button.innerText || button.getAttribute("aria-label") || "").trim().toLowerCase();
    if (/^(check answers?|submit(?: test| answers?)?|finish(?: test)?|complete|mark as learned|kiểm tra|nộp bài|hoàn thành|đã học)$/i.test(label)) {
      recordActivity();
    }
  }, true);

  window.OopsTracker = {
    recordActivity,
    recordStudyDay,
    getData,
    resetData,
    todayKey,
    recordQuizResult,
    getQuizStats,
    // API thuật toán học từ lỗi sai mới
    recordMistake,
    reviewMistake,
    getDueMistakes
  };
})();
