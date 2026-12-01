# Oops! Writing AI backend

The frontend is hosted on GitHub Pages. The AI key must NOT be placed in writing.js or any public GitHub file.

## Deploy the backend
1. Create a Cloudflare Worker named `oops-writing-ai` using `worker.js`.
2. In Worker Settings → Variables and Secrets, add a **Secret** named `GEMINI_API_KEY`. Never add it as a plain text variable and never commit it to GitHub.
3. Deploy the Worker and copy its public URL.
4. In `writing.js`, replace `PASTE_CLOUDFLARE_WORKER_URL_HERE` with that Worker URL, then commit the change.
5. Test from the Oops! GitHub Pages domain.

The Worker only accepts requests from https://oops-english.github.io and uses Gemini API model `gemini-3.8-flash`. If the site domain changes, update ALLOWED_ORIGIN in worker.js.

## Safety and usage
- Keep API keys private; never send the key in chat or paste it into a public repository.
- The API provider's free tier may have limited availability and data-use terms. Review current terms with a parent/teacher before enabling real student use.
- Do not submit personal information in student essays. Use sample or anonymised writing for demos.
- AI scores are estimates, not official IELTS results.
- Add rate limits and usage monitoring before opening the endpoint to the public.
