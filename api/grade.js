// Oops! Writing AI API for Vercel
// Set GEMINI_API_KEY in Vercel Project Settings > Environment Variables.
const MODEL = "gemini-3.8-flash";
const GITHUB_ORIGIN = "https://oops-english.github.io";

function send(res, status, data) {
  res.status(status).json(data);
}

export default async function handler(req, res) {
  const origin = req.headers.origin || "";
  const allowedOrigin = origin === GITHUB_ORIGIN || /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin);\n  if (allowedOrigin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (!allowedOrigin) return send(res, 403, { error: "Origin không được phép." });
  if (req.method !== "POST") return send(res, 405, { error: "Chỉ hỗ trợ POST." });
  if (!process.env.GEMINI_API_KEY) return send(res, 503, { error: "Thiếu GEMINI_API_KEY trong Vercel Environment Variables." });

  try {
    const body = req.body || {};
    const task = body.task === "task1" ? "Task 1" : body.task === "task2" ? "Task 2" : "";
    const prompt = String(body.prompt || "").trim();
    const essay = String(body.essay || "").trim();
    const image = body.image || null;
    if (!task || !prompt || !essay) return send(res, 400, { error: "Thiếu dạng bài, đề bài hoặc bài viết." });
    if (prompt.length > 5000 || essay.length > 14000) return send(res, 413, { error: "Đề hoặc bài viết quá dài." });
    if (image && (task !== "Task 1" || !/^image\/(png|jpeg|webp)$/.test(image.mimeType || "") || typeof image.data !== "string" || image.data.length > 5600000)) {
      return send(res, 400, { error: "Ảnh không hợp lệ hoặc vượt quá 4 MB. Chỉ hỗ trợ PNG, JPG hoặc WEBP cho Task 1." });
    }

    const instructions = `You are an experienced IELTS Academic Writing examiner and tutor.
Assess using the public IELTS Writing band descriptors. This is an estimate, never an official IELTS result.
Task: ${task}. For Task 1 assess Task Achievement. For Task 2 assess Task Response.
Assess exactly four criteria: Task Achievement / Task Response; Coherence and Cohesion; Lexical Resource; Grammatical Range and Accuracy.
Use bands from 0 to 9 in 0.5 increments. Overall is the arithmetic mean of the four criteria rounded to the nearest 0.5.
Be evidence-based. Do not invent chart data, quotations, facts, or learner errors. If the essay is too short, irrelevant, or an image is unreadable, explain the limitation and score cautiously.
Every "original" excerpt in corrections must occur verbatim in the learner essay.
Write feedback and explanations in Vietnamese. Keep corrected English and improved_version in English.
Preserve the learner's core ideas; do not add unsupported facts.
Return ONLY valid JSON in this exact shape:
{
 "overall": 0,
 "criteria": [
  {"name":"Task Achievement / Task Response","band":0,"feedback":"Vietnamese feedback","evidence":["specific evidence"]},
  {"name":"Coherence and Cohesion","band":0,"feedback":"Vietnamese feedback","evidence":["specific evidence"]},
  {"name":"Lexical Resource","band":0,"feedback":"Vietnamese feedback","evidence":["specific evidence"]},
  {"name":"Grammatical Range and Accuracy","band":0,"feedback":"Vietnamese feedback","evidence":["specific evidence"]}
 ],
 "strengths":["Vietnamese"], "priorities":["Vietnamese"],
 "corrections":[{"original":"exact excerpt","corrected":"English correction","reason":"Vietnamese explanation","category":"Grammar|Vocabulary|Coherence|Task"}],
 "paragraph_feedback":[{"paragraph":1,"feedback":"Vietnamese feedback"}],
 "improved_version":"Revised English essay",
 "word_count":0,
 "task_coverage":"Vietnamese evaluation",
 "disclaimer":"Điểm do AI ước tính để tham khảo, không phải kết quả chấm thi IELTS chính thức."
}
If no clear errors exist, return an empty corrections array.`;

    const parts = [{ text: instructions + "\n\nTASK PROMPT:\n" + prompt + "\n\nLEARNER ESSAY:\n" + essay }];
    if (image) parts.push({ inline_data: { mime_type: image.mimeType, data: image.data } });

    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent";
    let response, rawText = "";
    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: 12000, thinkingConfig: { thinkingLevel: "low" } }
        })
      });
      rawText = await response.text();
      if (response.ok || ![429, 500, 503, 504].includes(response.status) || attempt === 2) break;
      await new Promise(resolve => setTimeout(resolve, 900 * (attempt + 1)));
    }
    let raw = {};
    try { raw = rawText ? JSON.parse(rawText) : {}; } catch (_) {}
    if (!response.ok) return send(res, 502, { error: "Gemini HTTP " + response.status + ": " + (raw.error?.message || rawText.slice(0, 400)) });

    const output = raw.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
    if (!output) return send(res, 502, { error: "Gemini không trả nội dung chấm bài." });
    let result;
    try {
      const cleaned = output.trim().replace(/^\`\`\`(?:json)?\s*/i, "").replace(/\s*\`\`\`$/, "");
      result = JSON.parse(cleaned);
    } catch (_) {
      return send(res, 502, { error: "Phản hồi Gemini không phải JSON hợp lệ." });
    }
    if (!Array.isArray(result.criteria) || result.criteria.length !== 4 || typeof result.overall !== "number") {
      return send(res, 502, { error: "Gemini phản hồi thiếu một hoặc nhiều tiêu chí chấm." });
    }
    return send(res, 200, { result, model: MODEL, estimated: true });
  } catch (error) {
    return send(res, 500, { error: String(error?.message || error || "Lỗi máy chủ.") });
  }
}
