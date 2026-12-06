/**
 * Google Gemini REST API helper (plain fetch, no SDK) with 10-second timeout
 * and safe rule-based fallbacks so routes never crash if AI is unavailable.
 */

import {
  formatLocaleMonth,
  normalizeLang,
  tCrop,
  tSeason,
  tSoil,
  tState,
  translate,
  translateRecommendation,
} from "@/lib/i18n";

const GEMINI_TIMEOUT_MS = 10000;
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const SYSTEM_INSTRUCTIONS = {
  en: "Respond in simple, short, friendly English for an Indian farmer, no markdown, max 60 words, no guarantees about prices.",
  hi: "Respond in Hindi (Devanagari script). Respond in simple, short, friendly language for an Indian farmer, no markdown, max 60 words, no guarantees about prices. Use Indian Rupees with Latin digits like ₹2,480.",
  pa: "Respond in Punjabi (Gurmukhi script). Respond in simple, short, friendly language for an Indian farmer, no markdown, max 60 words, no guarantees about prices. Use Indian Rupees with Latin digits like ₹2,480.",
};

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
 * Returns plain text in the requested language on success, or null if unavailable.
 */
export async function generateExplanation(prompt, lang = "en") {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your-gemini-api-key") {
    return null;
  }

  const safeLang = normalizeLang(lang);
  const systemInstruction = SYSTEM_INSTRUCTIONS[safeLang] || SYSTEM_INSTRUCTIONS.en;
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
            parts: [{ text: `${systemInstruction}\n\n${prompt}` }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 160,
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
 * Deterministic localized rule-based reason for a crop suggestion card.
 */
export function buildCropFallbackReason({ crop, soilType, season, modalPrice, lang = "en" }) {
  const safeLang = normalizeLang(lang);
  const formattedPrice = Number(modalPrice || 0).toLocaleString("en-IN");

  return translate(safeLang, "insights.cropFallbackReason", {
    crop: tCrop(crop, safeLang),
    soil: tSoil(soilType, safeLang),
    season: tSeason(season, safeLang),
    price: formattedPrice,
  });
}

/**
 * Deterministic localized rule-based summary for the selling-window hero card.
 */
export function buildSellingFallbackExplanation({
  crop,
  district,
  state,
  recommendation,
  trend,
  bestMonths = [],
  currentModalPrice,
  lang = "en",
}) {
  const safeLang = normalizeLang(lang);
  const localizedCrop = tCrop(crop, safeLang);
  const localizedState = tState(state, safeLang);
  const place = district ? `${district}, ${localizedState}` : localizedState;
  const formattedPrice = Number(currentModalPrice || 0).toLocaleString("en-IN");
  const localizedRecommendation = translateRecommendation(recommendation, safeLang);

  const topMonthLocalized = bestMonths[0]
    ? formatLocaleMonth(bestMonths[0], safeLang, "long")
    : "";
  const topMonthText = topMonthLocalized
    ? translate(safeLang, "insights.sellingFallbackTopMonth", { month: topMonthLocalized })
    : "";

  const templateKey =
    trend === "rising"
      ? "insights.sellingFallbackRising"
      : trend === "falling"
        ? "insights.sellingFallbackFalling"
        : "insights.sellingFallbackStable";

  return translate(safeLang, templateKey, {
    crop: localizedCrop,
    place,
    price: formattedPrice,
    recommendation: localizedRecommendation,
    topMonthText,
  });
}
