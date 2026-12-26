// api/chat.js — serverless function, runs on Vercel's servers.
// The API key lives here (GEMINI_API_KEY env variable), never in the browser.
// Uses Node's built-in fetch, so there are no packages to install.

// Tried in order: if one is retired or overloaded, the next is used.
// Set GEMINI_MODEL in Vercel to try a different model first without editing code.
const MODELS = [
  process.env.GEMINI_MODEL,
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
].filter(Boolean);

// 404 = model retired, 429 = quota for that model, 5xx = Google overloaded
const shouldTryNext = status => status === 404 || status === 429 || status >= 500;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt } = req.body || {};
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'No prompt provided' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not set on the server. Add it, then redeploy.',
    });
  }

  let lastError = 'Gemini did not respond.';
  let lastStatus = 502;

  for (const model of MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json', // always valid JSON, no ``` fences
              maxOutputTokens: 8192, // newer models also spend this on "thinking"
            },
          }),
          signal: AbortSignal.timeout(18000),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        lastStatus = response.status;
        lastError = data?.error?.message || `Gemini returned status ${response.status}`;
        console.error(`Gemini error (${model}, ${lastStatus}):`, lastError);
        if (shouldTryNext(response.status)) continue;
        break; // bad key etc. — another model won't help
      }

      const candidate = data?.candidates?.[0];
      const text = (candidate?.content?.parts || [])
        .filter(part => !part.thought)
        .map(part => part.text || '')
        .join('');

      if (text) return res.status(200).json({ text });

      const reason = data?.promptFeedback?.blockReason || candidate?.finishReason || 'unknown';
      lastStatus = 502;
      lastError = `Gemini returned an empty answer (${reason}).`;
      console.error(`Gemini empty answer (${model}):`, reason);
    } catch (err) {
      lastStatus = 502;
      lastError = 'Could not reach Gemini.';
      console.error(`Gemini request failed (${model}):`, err);
    }
  }

  return res.status(lastStatus).json({ error: lastError });
};
