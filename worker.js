const ALLOWED_ORIGIN = "https://oops-english.github.io";
const MODEL = "gemini-3.8-flash";
const MAX_ESSAY_CHARS = 14000;
const MAX_PROMPT_CHARS = 5000;
const MAX_IMAGE_BYTES = 4_000_000;

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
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
      if (image && (!/^image\/(png|jpeg|webp)$/.test(image.mimeType || "") || String(image.data || "").length > MAX_IMAGE_BYTES * 1.4)) {
        return json({ error: "Ảnh không hợp lệ hoặc vượt quá dung lượng cho phép (4 MB)." }, 400);
      }

      const system = `You are an experienced IELTS Academic Writing examiner and writing tutor. Assess the learner's response using the official public IELTS Writing band descriptors, but never claim this is an official IELTS result. Be strict, fair, specific, and evidence-based. The task is ${task}. For Task 1 assess Task Achievement; for Task 2 assess Task Response. Assess all four criteria separately on the IELTS 0-9 scale in 0.5 increments. Overall is the arithmetic mean rounded to the nearest 0.5. If the response is too short, off-topic, or the chart/image cannot be read, explain the limitation and do not invent missing data. Do not penalize a learner for using a different valid interpretation if supported by the prompt. Return ONLY valid JSON with this schema:
{
 "overall": number,
 "criteria": [
  {"name":"Task Achievement / Task Response","band":number,"feedback":"string","evidence":["string"]},
  {"name":"Coherence and Cohesion","band":number,"feedback":"string","evidence":["string"]},
  {"name":"Lexical Resource","band":number,"feedback":"string","evidence":["string"]},
  {"name":"Grammatical Range and Accuracy","band":number,"feedback":"string","evidence":["string"]}
 ],
 "strengths":["string"],
 "priorities":["string"],
 "corrections":[{"original":"exact excerpt","corrected":"suggested correction","reason":"Vietnamese explanation","category":"Grammar|Vocabulary|Coherence|Task"}],
 "paragraph_feedback":[{"paragraph":1,"feedback":"Vietnamese feedback"}],
 "improved_version":"A revised version preserving the learner's core ideas and not adding unsupported facts.",
 "word_count":number,
 "task_coverage":"Vietnamese evaluation of how well the response answers the prompt",
 "disclaimer":"Điểm do AI ước tính để tham khảo, không phải kết quả chấm thi IELTS chính thức."
}
Write all feedback in Vietnamese, while keeping corrected English text in English. Do not fabricate quotations: every original excerpt must occur in the learner's essay. If no clear errors exist, return an empty corrections array.`;

      const parts = [
        { text: system + "\n\nTASK PROMPT:\n" + prompt + "\n\nLEARNER ESSAY:\n" + essay }
      ];
      if (image) parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });

      const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: 7000 }
        })
      });
      const raw = await upstream.json();
      if (!upstream.ok) return json({ error: raw.error?.message || "AI provider returned an error." }, 502);
      const text = raw.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
      let result;
      try { result = JSON.parse(text); }
      catch { return json({ error: "AI trả về kết quả không đúng định dạng. Hãy thử nộp lại." }, 502); }

      if (!Array.isArray(result.criteria) || result.criteria.length !== 4 || typeof result.overall !== "number") {
        return json({ error: "Kết quả chấm chưa đầy đủ. Hãy thử lại." }, 502);
      }
      return json({ result, model: MODEL, estimated: true });
    } catch (error) {
      return json({ error: "Không thể xử lý bài viết lúc này. " + String(error.message || error) }, 500);
    }
  }
};