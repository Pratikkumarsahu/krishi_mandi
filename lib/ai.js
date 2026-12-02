/**
 * Google Gemini REST API helper (plain fetch, no SDK) with 10-second timeout
 * and safe rule-based fallbacks so routes never crash if AI is unavailable.
 */

const GEMINI_TIMEOUT_MS = 10000;
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const SYSTEM_INSTRUCTION =
  "Respond in simple, short, friendly English for an Indian farmer, no markdown, max 60 words, no guarantees about prices.";

/**
 * Strip stray markdown characters and enforce clean single-paragraph plain text.
 */
function sanitizePlainText(text) {
  if (!text) return null;
  const cleaned = String(text)
    .replace(/[*_`#>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || null;
}

/**
 * Call the Gemini REST API with a 10-second timeout.
 * Returns plain text on success, or null if GEMINI_API_KEY is missing, fails, or times out.
 */
export async function generateExplanation(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your-gemini-api-key") {
    return null;
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${SYSTEM_INSTRUCTION}\n\n${prompt}` }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 140,
        },
      }),
    });

    if (!response.ok) {
      return null;
    }

    const json = await response.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    return sanitizePlainText(rawText);
  } catch {
    // Timeouts, network errors, or invalid JSON gracefully fall back to rule-based text
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Deterministic rule-based reason for a crop suggestion card.
 */
export function buildCropFallbackReason({ crop, soilType, season, modalPrice }) {
  const formattedPrice = Number(modalPrice || 0).toLocaleString("en-IN");
  return `${crop} grows well in ${soilType} soil in ${season} season and is currently trading at ₹${formattedPrice}/qtl.`;
}

/**
 * Deterministic rule-based summary for the selling-window hero card.
 */
export function buildSellingFallbackExplanation({
  crop,
  district,
  state,
  recommendation,
  trend,
  bestMonths = [],
  currentModalPrice,
}) {
  const place = district ? `${district}, ${state}` : state;
  const formattedPrice = Number(currentModalPrice || 0).toLocaleString("en-IN");
  const topMonthText = bestMonths[0] ? ` Past rates peaked around ${bestMonths[0]}.` : "";

  if (trend === "rising") {
    return `${crop} prices in ${place} are currently around ₹${formattedPrice}/qtl with an upward trend. Recommendation: ${recommendation}.${topMonthText}`;
  }
  if (trend === "falling") {
    return `${crop} prices in ${place} are easing near ₹${formattedPrice}/qtl. Recommendation: ${recommendation} at your best nearby mandi.${topMonthText}`;
  }
  return `${crop} rates in ${place} are steady near ₹${formattedPrice}/qtl. Recommendation: ${recommendation}.${topMonthText}`;
}
