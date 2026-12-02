"use client";

import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SOURCE_CONFIG = {
  live: {
    label: "Live",
    lightVariant: "positive",
    darkVariant: "darkPositive",
    dotColor: "bg-leaf-green",
  },
  cached: {
    label: "Cached",
    lightVariant: "tertiary",
    darkVariant: "glass",
    dotColor: "bg-harvest-gold",
  },
  sample: {
    label: "Sample data",
    lightVariant: "clay",
    darkVariant: "glass",
    dotColor: "bg-soft-clay",
  },
};

/**
 * Displays whether price data came from live government API, cached MongoDB, or sample seed data.
 */
export function DataSourceBadge({ source = "sample", dark = false, className = "" }) {
  const cfg = SOURCE_CONFIG[source] || SOURCE_CONFIG.sample;
  const variant = dark ? cfg.darkVariant : cfg.lightVariant;

  return (
    <Badge variant={variant} className={`font-label text-label-sm ${className}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dotColor}`} aria-hidden="true" />
      <span>{cfg.label}</span>
    </Badge>
  );
}

/**
 * Displays whether explanation copy came from Gemini AI or deterministic rule-based logic.
 */
export function AiSourceBadge({ aiGenerated = false, dark = false, className = "" }) {
  const variant = dark
    ? aiGenerated
      ? "darkPositive"
      : "glass"
    : aiGenerated
      ? "positive"
      : "tertiary";

  return (
    <Badge variant={variant} className={`font-label text-label-sm ${className}`}>
      <Sparkles className="w-3 h-3" aria-hidden="true" />
      <span>{aiGenerated ? "AI generated" : "Rule based"}</span>
    </Badge>
  );
}
