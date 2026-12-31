/**
 * Optional Google Gemini API Integration with Graceful Deterministic Fallback.
 * Uses native fetch with x-goog-api-key header and strict request timeouts.
 * Returns null whenever GEMINI_API_KEY is unset, unavailable, or times out.
 */

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';

export function isGeminiConfigured() {
  return Boolean((process.env.GEMINI_API_KEY || '').trim());
}

async function requestGeminiGenerateContent({
  systemPrompt = '',
  userPrompt = '',
  temperature = 0.4,
  maxOutputTokens = 900,
  timeoutMs = 15000,
  jsonMode = false,
}) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || !userPrompt) return null;

  const model = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  const endpoint = `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent`;

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  if (systemPrompt) {
    body.systemInstruction = {
      parts: [{ text: systemPrompt }],
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[Gemini] API HTTP ${response.status}: ${errText.slice(0, 160)}`);
      return null;
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return null;

    const text = parts
      .map((p) => (typeof p?.text === 'string' ? p.text : ''))
      .join('')
      .trim();

    return text || null;
  } catch (err) {
    console.warn(`[Gemini] Fallback triggered: ${err?.message || 'Request failed'}`);
    return null;
  }
}

/**
 * Generates plain/markdown text via Gemini generateContent API.
 * Returns null if GEMINI_API_KEY is unset or the request fails.
 */
export async function generateGeminiText({
  systemPrompt = '',
  userPrompt = '',
  temperature = 0.45,
  maxOutputTokens = 900,
  timeoutMs = 15000,
} = {}) {
  return requestGeminiGenerateContent({
    systemPrompt,
    userPrompt,
    temperature,
    maxOutputTokens,
    timeoutMs,
    jsonMode: false,
  });
}

/**
 * Generates and parses JSON output from Gemini.
 * Returns parsed object or null if unavailable/invalid JSON.
 */
export async function generateGeminiJson({
  systemPrompt = '',
  userPrompt = '',
  temperature = 0.25,
  maxOutputTokens = 900,
  timeoutMs = 15000,
} = {}) {
  const raw = await requestGeminiGenerateContent({
    systemPrompt,
    userPrompt,
    temperature,
    maxOutputTokens,
    timeoutMs,
    jsonMode: true,
  });
  if (!raw) return null;

  try {
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.warn(`[Gemini] Invalid JSON fallback triggered: ${err?.message || 'Parse failed'}`);
    return null;
  }
}
