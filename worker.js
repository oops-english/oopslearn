// Oops! IELTS Writing AI backend — Cloudflare Worker
// Required Worker Secret: GEMINI_API_KEY. Never put the key in website code.
const ALLOWED_ORIGIN = "https://oops-english.github.io";
const MODEL = "gemini-3.8-flash";
const MAX_ESSAY_CHARS = 14000;
const MAX_PROMPT_CHARS = 5000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_OUTPUT_TOKENS = 12000;
const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

function parseModelJson(text) {
  let value = String(text || "").trim();
  value = value.replace(/^\`\`\`(?:json)?\s*/i, "").replace(/\s*\`\`\`$/, "");
  try { return JSON.parse(value); } catch (_) {}
  const first = value.indexOf("{");
  const last = value.lastIndexOf("}");
  if (first >= 0 && last > first) return JSON.parse(value.slice(first, last + 1));
  throw new Error("Không tìm thấy JSON hợp lệ trong phản hồi của Gemini.");
}

async function callGemini(parts, apiKey) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent";
  let lastMessage = "Gemini chưa trả về kết quả.";
  for (let attempt = 0; attempt < 3; attempt++) {
    let response;
    let rawText = "";
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseMimeType: "application/json",
            maxOutputTokens: MAX_OUTPUT_TOKENS,
            thinkingConfig: { thinkingLevel: "low" }
          }
        })
      });
      rawText = await response.text();
    } catch (error) {
      lastMessage = "Không kết nối được Gemini: " + String(error && error.message || error);
      if (attempt < 2) {
        await new Promise(resolve => setTimeout(resolve, 800 * (attempt + 1)));
        continue;
      }
      throw new Error(lastMessage);
    }

    let raw = {};
    try { raw = rawText ? JSON.parse(rawText) : {}; } catch (_) {}
    if (response.ok) {
      const candidate = raw.candidates && raw.candidates[0];
      const output = candidate && candidate.content && Array.isArray(candidate.content.parts)
        ? candidate.content.parts.map(part => part.text || "").join("")
        : "";
      if (!output) {
        const reason = candidate && candidate.finishReason ? " (" + candidate.finishReason + ")" : "";
        throw new Error("Gemini không trả nội dung chấm bài" + reason + ". Hãy thử nộp lại.");
      }
      return parseModelJson(output);
    }

    const providerMessage = raw.error && raw.error.message
      ? raw.error.message
      : rawText.slice(0, 500) || "Không có thông tin lỗi từ Gemini.";
    lastMessage = "Gemini HTTP " + response.status + ": " + providerMessage;
    if (![429, 500, 503, 504].includes(response.status) || attempt === 2) {
      throw new Error(lastMessage);
    }
    await new Promise(resolve => setTimeout(resolve, 900 * Math.pow(2, attempt)));
  }
  throw new Error(lastMessage);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    // A simple GET health check lets the Cloudflare dashboard Preview open.
    // Actual grading requests remain restricted to the Oops! GitHub Pages origin.
    if (request.method === "GET" || request.method === "HEAD") {
      return json({
        ok: true,
        service: "Oops! IELTS Writing AI",
        model: MODEL,
        apiKeyConfigured: Boolean(env.GEMINI_API_KEY),
        message: "Worker is running. Submit an essay from the Oops! website to test grading."
      }, 200, origin === ALLOWED_ORIGIN ? corsHeaders : {});
    }

    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Origin not allowed", {
        status: 403,
        headers: { "Cache-Control": "no-store", "Vary": "Origin" }
      });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405, corsHeaders);
    }

    if (!env.GEMINI_API_KEY) {
      return json({ error: "Cloudflare chưa nhận được Secret GEMINI_API_KEY. Hãy kiểm tra Secret trong môi trường Production." }, 503, corsHeaders);
    }

    try {
      let body;
      try {
        body = await request.json();
      } catch (_) {
        return json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ." }, 400, corsHeaders);
      }

      const task = body.task === "task1" ? "Task 1" : body.task === "task2" ? "Task 2" : "";
      const prompt = String(body.prompt || "").trim();
      const essay = String(body.essay || "").trim();
      const image = body.image || null;

      if (!task || !prompt || !essay) {
        return json({ error: "Thiếu dạng bài, đề bài hoặc bài viết. Hãy quay lại đề và nhập nội dung trước khi nộp." }, 400, corsHeaders);
      }
      if (prompt.length > MAX_PROMPT_CHARS || essay.length > MAX_ESSAY_CHARS) {
        return json({ error: "Đề hoặc bài viết quá dài. Hãy rút gọn nội dung rồi thử lại." }, 413, corsHeaders);
      }
      if (image && (
        task !== "Task 1" ||
        !/^image\/(png|jpeg|webp)$/.test(image.mimeType || "") ||
        typeof image.data !== "string" ||
        image.data.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 16
      )) {
        return json({ error: "Ảnh không hợp lệ hoặc vượt quá 4 MB. Chỉ hỗ trợ PNG, JPG hoặc WEBP cho Task 1." }, 400, corsHeaders);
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
 "strengths":["Vietnamese"],
 "priorities":["Vietnamese"],
 "corrections":[{"original":"exact excerpt","corrected":"English correction","reason":"Vietnamese explanation","category":"Grammar|Vocabulary|Coherence|Task"}],
 "paragraph_feedback":[{"paragraph":1,"feedback":"Vietnamese feedback"}],
 "improved_version":"Revised English essay",
 "word_count":0,
 "task_coverage":"Vietnamese evaluation",
 "disclaimer":"Điểm do AI ước tính để tham khảo, không phải kết quả chấm thi IELTS chính thức."
}
If no clear errors exist, return an empty corrections array.`;

      const parts = [{
        text: instructions + "\n\nTASK PROMPT:\n" + prompt + "\n\nLEARNER ESSAY:\n" + essay
      }];
      if (image) {
        // Gemini REST API uses snake_case fields for inline image data.
        parts.push({
          inline_data: {
            mime_type: image.mimeType,
            data: image.data
          }
        });
      }

      const result = await callGemini(parts, env.GEMINI_API_KEY);
      if (!result || !Array.isArray(result.criteria) || result.criteria.length !== 4 ||
          typeof result.overall !== "number" || !Number.isFinite(result.overall)) {
        return json({ error: "Gemini đã phản hồi nhưng kết quả thiếu một hoặc nhiều tiêu chí. Hãy nộp lại bài." }, 502, corsHeaders);
      }

      return json({ result, model: MODEL, estimated: true }, 200, corsHeaders);
    } catch (error) {
      return json({
        error: String(error && error.message || error || "Không thể xử lý bài viết lúc này.")
      }, 502, corsHeaders);
    }
  }
};
