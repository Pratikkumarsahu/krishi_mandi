/**
 * AI insights helper using Google Gemini API with a deterministic rule-based fallback.
 */

export function buildRuleBasedInsight({ crop, soilType, season, trend = "stable" }) {
  const trendAdvice =
    trend === "rising"
      ? "Prices have shown upward momentum recently. Holding for 5–7 days could improve returns if storage is dry."
      : trend === "falling"
      ? "Prices have softened slightly. Consider selling in staggered lots at the highest-paying nearby mandi."
      : "Prices are steady. Compare nearby mandis within 30 km to capture ₹80–₹150/qtl extra margin.";

  return {
    source: "rule-based",
    summary: `For ${crop || "your selected crop"} in ${soilType || "regional"} soil (${
      season || "current"
    } season): ${trendAdvice}`,
  };
}
