"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { NumberTicker } from "@/components/ui/number-ticker";
import { TiltCard } from "@/components/ui/tilt-card";

/**
 * Reusable 3D-tilt price card with animated JetBrains Mono counter and trend badge.
 */
export function PriceCard({
  label,
  title,
  subtitle,
  price,
  priceSuffix = "",
  delta,
  positive = true,
  note,
  featured = false,
  className = "",
}) {
  const badgeVariant = !positive ? "negative" : featured ? "darkPositive" : "positive";

  return (
    <TiltCard
      className={`flex ${className}`}
      glareColor={featured ? "rgba(242, 179, 61, 0.2)" : "rgba(63, 163, 77, 0.12)"}
    >
      <Card variant={featured ? "featured" : "elevated"} className="w-full justify-between">
        <header className="flex flex-wrap items-start justify-between gap-gutter-sm">
          {label ? (
            <span
              className={`font-label text-label-sm uppercase ${
                featured ? "text-harvest-gold" : "text-light-on-surface-variant"
              }`}
            >
              {label}
            </span>
          ) : (
            <div className="min-w-0">
              <h3 className="font-title text-title-md text-forest-green break-words">{title}</h3>
              {subtitle && (
                <p className="font-body text-body-md text-light-on-surface-variant break-words">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {delta && (
            <Badge variant={badgeVariant} className="font-mono tabular-nums shrink-0">
              {positive ? (
                <TrendingUp className="w-3 h-3" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{delta}</span>
            </Badge>
          )}
        </header>

        <div>
          <p
            className={`font-mono leading-tight break-words ${
              label ? "text-display-md-mobile md:text-display-md" : "text-mono-lg"
            } ${featured ? "text-harvest-gold" : "text-forest-green"}`}
          >
            <NumberTicker value={price} prefix="₹" suffix={priceSuffix} />
          </p>
          {note && (
            <p
              className={`font-body text-body-md mt-gutter-xs ${
                featured ? "text-dark-on-surface-variant" : "text-light-on-surface-variant"
              }`}
            >
              {note}
            </p>
          )}
        </div>
      </Card>
    </TiltCard>
  );
}
