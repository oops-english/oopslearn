// Oops! IELTS Writing AI backend. Deploy as a Cloudflare Worker.
// Configure GEMINI_API_KEY as a Worker Secret; never commit the key.
const ALLOWED_ORIGIN = "https://oops-english.github.io";
const MODEL = "gemini-3.8-flash";
const MAX_ESSAY_CHARS = 14000;
const MAX_PROMPT_CHARS = 5000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return new Response("Origin not allowed", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
    if (!env.GEMINI_API_KEY) return json({ error: "AI backend chưa được cấu hình API key." }, 503);
    try {
      const body = await request.json();
      const task = body.task === "task1" ? "Task 1" : body.task === "task2" ? "Task 2" : "";
      const prompt = String(body.prompt || "").trim();
      const essay = String(body.essay || "").trim();
      const image = body.image || null;
      if (!task || !prompt || !essay) return json({ error: "Thiếu dạng bài, đề bài hoặc bài viết." }, 400);
      if (prompt.length > MAX_PROMPT_CHARS || essay.length > MAX_ESSAY_CHARS) return json({ error: "Nội dung quá dài. Hãy rút gọn đề hoặc bài viết." }, 413);
      if (image && (task !== "Task 1" || !/^image\/(png|jpeg|webp)$/.test(image.mimeType || "") || typeof image.data !== "string" || image.data.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 16)) {
        return json({ error: "Ảnh không hợp lệ hoặc vượt quá 4 MB." }, 400);
      }
      const instructions = "You are an IELTS Academic Writing tutor. Evaluate using public IELTS Writing band descriptors. This is an estimate, never an official IELTS result. Task: " + task + ". For Task 1 assess Task Achievement; for Task 2 assess Task Response. Assess exactly four criteria separately: (1) Task Achievement / Task Response, (2) Coherence and Cohesion, (3) Lexical Resource, (4) Grammatical Range and Accuracy. Use bands from 0 to 9 in 0.5 increments. Overall is the average of the four criteria rounded to the nearest 0.5. Be evidence-based and do not invent chart data, quotations, or facts. If the answer is too short, irrelevant, or the image is unreadable, clearly explain the limitation. Every original excerpt in corrections must appear verbatim in the learner essay. Feedback and explanations must be in Vietnamese; corrected English and improved essay remain in English. Preserve the learner's main ideas and do not write unsupported facts. Return ONLY valid JSON with this schema: {\"overall\":number,\"criteria\":[{\"name\":\"Task Achievement / Task Response\",\"band\":number,\"feedback\":\"Vietnamese\",\"evidence\":[\"specific evidence\"]},{\"name\":\"Coherence and Cohesion\",\"band\":number,\"feedback\":\"Vietnamese\",\"evidence\":[\"specific evidence\"]},{\"name\":\"Lexical Resource\",\"band\":number,\"feedback\":\"Vietnamese\",\"evidence\":[\"specific evidence\"]},{\"name\":\"Grammatical Range and Accuracy\",\"band\":number,\"feedback\":\"Vietnamese\",\"evidence\":[\"specific evidence\"]}],\"strengths\":[\"Vietnamese\"],\"priorities\":[\"Vietnamese\"],\"corrections\":[{\"original\":\"exact excerpt\",\"corrected\":\"English correction\",\"reason\":\"Vietnamese explanation\",\"category\":\"Grammar or Vocabulary or Coherence or Task\"}],\"improved_version\":\"English revised essay\",\"task_coverage\":\"Vietnamese\",\"disclaimer\":\"Điểm do AI ước tính để tham khảo, không phải kết quả chấm thi IELTS chính thức.\"}.";
      const parts = [{ text: instructions + "\n\nTASK PROMPT:\n" + prompt + "\n\nLEARNER ESSAY:\n" + essay }];
      if (image) parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
      const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: 7000, temperature: 0.2 }
        })
      });
      const raw = await upstream.json();
      if (!upstream.ok) return json({ error: "Gemini HTTP " + upstream.status + ": " + (raw.error && raw.error.message ? raw.error.message : "Dịch vụ AI đang gặp lỗi.") }, 502);
      const candidate = raw.candidates && raw.candidates[0];
      const output = candidate && candidate.content && candidate.content.parts
        ? candidate.content.parts.map(part => part.text || "").join("") : "";
      if (!output) return json({ error: "Gemini không trả về nội dung chấm bài" + (candidate && candidate.finishReason ? " (finishReason: " + candidate.finishReason + ")" : "") + ". Hãy thử bài ngắn hơn hoặc kiểm tra giới hạn API." }, 502);
      let result;
      try { result = JSON.parse(output); } catch (error) { return json({ error: "AI trả về kết quả không đúng định dạng. Hãy thử lại." }, 502); }
      if (!Array.isArray(result.criteria) || result.criteria.length !== 4 || typeof result.overall !== "number") {
        return json({ error: "Kết quả chấm chưa đầy đủ. Hãy thử lại." }, 502);
      }
      return json({ result, model: MODEL, estimated: true });
    } catch (error) {
      return json({ error: "Không thể xử lý bài viết lúc này. " + String(error.message || error) }, 500);
    }
  }
};