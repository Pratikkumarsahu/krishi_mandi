"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { NumberTicker } from "@/components/ui/number-ticker";
import { TiltCard } from "@/components/ui/tilt-card";
import { useTranslation } from "@/components/LanguageProvider";

const RING_RADIUS = 22;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getRingColor(score) {
  if (score >= 85) return "#3FA34D";
  if (score >= 70) return "#F2B33D";
  return "#D98A6C";
}

function getIconBoxStyle(index) {
  if (index === 0) return "bg-light-primary-container text-light-on-primary-container";
  if (index === 1) return "bg-light-tertiary-container text-light-on-tertiary-container";
  return "bg-soft-clay-tint text-on-soft-clay";
}

/**
 * Reusable 3D-tilt crop suggestion card with animated suitability score ring
 * and expected profit counters (per acre & full land) in JetBrains Mono.
 */
export function CropCard({
  index = 0,
  emoji = "🌱",
  name,
  durationDays,
  score,
  profitPerAcre,
  totalProfit,
  landAcres,
  reason,
}) {
  const { t, tCrop } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const displayName = tCrop(name);
  const clampedScore = Math.min(100, Math.max(0, Number(score) || 0));
  const targetOffset = Number(
    (RING_CIRCUMFERENCE * (1 - clampedScore / 100)).toFixed(1)
  );
  const ringColor = getRingColor(clampedScore);
  const iconBox = getIconBoxStyle(index);
  const isNegativeProfit = Number(profitPerAcre) < 0;

  return (
    <TiltCard className="w-full flex">
      <Card variant="interactive" className="w-full justify-between">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span
              className={`w-11 h-11 rounded-xl flex items-center justify-center text-headline-md shrink-0 ${iconBox}`}
              aria-hidden="true"
            >
              {emoji}
            </span>
            <div className="min-w-0">
              <h3 className="font-title text-title-lg text-forest-green break-words">
                {displayName}
              </h3>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                {t("insights.cropCardDuration", { days: durationDays })}
              </p>
            </div>
          </div>

          {/* Animated Suitability Score Ring */}
          <div
            className="relative w-14 h-14 flex items-center justify-center shrink-0"
            aria-label={t("insights.cropCardSuitabilityAria", { score: clampedScore })}
          >
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r={RING_RADIUS}
                fill="none"
                stroke="#E7E2D6"
                strokeWidth="5"
              />
              {prefersReducedMotion ? (
                <circle
                  cx="28"
                  cy="28"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="5"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={targetOffset}
                  strokeLinecap="round"
                />
              ) : (
                <motion.circle
                  cx="28"
                  cy="28"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="5"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
                  whileInView={{ strokeDashoffset: targetOffset }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.7, delay: index * 0.08, ease: [0.2, 0, 0, 1] }}
                  strokeLinecap="round"
                  className="print-ring-circle"
                  style={{ "--print-ring-offset": targetOffset }}
                />
              )}
            </svg>
            <span className="absolute font-mono text-label-sm text-forest-green tabular-nums">
              {clampedScore}%
            </span>
          </div>
        </header>

        <div className="bg-light-surface-container-low rounded-xl p-gutter-md flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {t("insights.cropCardExpectedProfit")}
            </span>
            <NumberTicker
              value={Math.abs(profitPerAcre)}
              prefix={isNegativeProfit ? "-₹" : "₹"}
              className={`text-mono-md ${isNegativeProfit ? "text-light-error" : "text-forest-green"}`}
            />
          </div>
          {landAcres && (
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-1 border-t border-light-outline-variant/40">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t("insights.cropCardFullLand", { acres: landAcres })}
              </span>
              <NumberTicker
                value={Math.abs(totalProfit)}
                prefix={Number(totalProfit) < 0 ? "-₹" : "₹"}
                className="text-mono-md text-light-secondary"
              />
            </div>
          )}
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          {reason}
        </p>
      </Card>
    </TiltCard>
  );
}
