"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookmarkCheck, BookmarkPlus, Brain, ChevronDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StaggerGrid, StaggerItem, SurfaceReveal } from "@/components/ui/motion-primitives";
import { TiltCard } from "@/components/ui/tilt-card";

const HEATMAP_WEEKS = [
  {
    week: "Week 1 (Dec 1–7)",
    note: "High arrivals • Hold",
    price: "₹2,540",
    style: "bg-dark-surface-container-low border border-dark-outline-variant/60 text-on-forest-green",
    noteStyle: "text-dark-on-surface-variant",
    priceStyle: "text-dark-on-surface-variant",
  },
  {
    week: "Week 2 (Dec 8–14)",
    note: "Best Window • Sell 70%",
    price: "₹2,710",
    style: "bg-harvest-gold text-on-harvest-gold shadow-md",
    noteStyle: "text-on-harvest-gold",
    priceStyle: "text-on-harvest-gold",
  },
  {
    week: "Week 3 (Dec 15–21)",
    note: "Good • Steady demand",
    price: "₹2,665",
    style: "bg-dark-secondary-container border border-leaf-green/50 text-dark-on-secondary-container",
    noteStyle: "text-dark-on-secondary-container",
    priceStyle: "text-dark-on-secondary-container",
  },
  {
    week: "Week 4 (Dec 22–31)",
    note: "Year-end slowdown",
    price: "₹2,590",
    style: "bg-dark-surface-container-low border border-dark-outline-variant/60 text-on-forest-green",
    noteStyle: "text-dark-on-surface-variant",
    priceStyle: "text-dark-on-surface-variant",
  },
];

const RECOMMENDED_CROPS = [
  {
    emoji: "🌾",
    iconBox: "bg-light-primary-container text-light-on-primary-container",
    name: "Wheat (HD-2967)",
    duration: "Duration: 120 days",
    score: 94,
    ringColor: "#3FA34D",
    dashOffset: 8.3,
    profit: "₹48,500",
    reason:
      "Alluvial soil and cool December nights match HD-2967; strong miller demand keeps bids above MSP.",
  },
  {
    emoji: "🌼",
    iconBox: "bg-light-tertiary-container text-light-on-tertiary-container",
    name: "Mustard (RH-749)",
    duration: "Duration: 105 days",
    score: 88,
    ringColor: "#F2B33D",
    dashOffset: 16.6,
    profit: "₹42,200",
    reason:
      "Low irrigation need and rising oilseed mill prices in Haryana give steady margins with lower input cost.",
  },
  {
    emoji: "🥔",
    iconBox: "bg-soft-clay-tint text-on-soft-clay",
    name: "Potato (Kufri)",
    duration: "Duration: 95 days",
    score: 82,
    ringColor: "#D98A6C",
    dashOffset: 24.9,
    profit: "₹39,800",
    reason:
      "Fast 95-day harvest fits before spring heat; cold-storage capacity nearby reduces price dip risk.",
  },
];

const WHY_POINTS = [
  {
    title: "1. Mandi Arrival Dip",
    desc: "Daily wheat arrivals in Karnal & Kurukshetra dropped 11% this week, tightening buyer supply.",
  },
  {
    title: "2. Weather Window",
    desc: "Dry 28°C days through Dec 14 keep grain moisture below 12%, avoiding quality deductions.",
  },
  {
    title: "3. Soil & Acreage Fit",
    desc: "Your 8.5-acre Alluvial plot yields best net return with Rabi Wheat followed by short-duration Mustard.",
  },
];

export default function InsightsPage() {
  const [saved, setSaved] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);

  return (
    <div className="flex flex-col">
      {/* Top: "Best time to sell" Hero Card with Calendar Heatmap */}
      <section className="bg-forest-green text-on-forest-green border-b border-dark-outline-variant/60 grain-overlay relative overflow-hidden">
        <div className="gold-glow absolute -top-20 right-0 w-96 h-96 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center relative z-10">
          <SurfaceReveal className="lg:col-span-6 flex flex-col gap-gutter-md">
            <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full glass-panel">
              <Sparkles className="w-4 h-4 text-harvest-gold" aria-hidden="true" />
              <span className="font-label text-label-sm text-harvest-gold">
                Krishi AI • Karnal, Haryana
              </span>
            </div>

            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green text-balance">
              Best time to sell: <span className="text-harvest-gold">Dec 8 – Dec 14</span>
            </h1>

            <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
              Sell 70% of your Wheat lot during Week 2 when regional millers bid ₹140–₹180 above
              MSP before winter fog slows mandi arrivals.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Button
                type="button"
                variant="harvest"
                size="pill"
                onClick={() => setSaved((prev) => !prev)}
              >
                {saved ? (
                  <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{saved ? "Report Saved" : "Save report"}</span>
              </Button>
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                Confidence: 92% • Updated today
              </span>
            </div>
          </SurfaceReveal>

          <SurfaceReveal delay={0.08} className="lg:col-span-6">
            <div className="glass-panel rounded-2xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
              <header className="flex items-center justify-between gap-gutter-sm flex-wrap">
                <div>
                  <h2 className="font-headline text-headline-md text-on-forest-green">
                    December Selling Heatmap
                  </h2>
                  <p className="font-label text-label-sm text-dark-on-surface-variant">
                    Weekly price strength forecast
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm font-label text-label-sm">
                  <span className="inline-flex items-center gap-1 text-dark-on-surface-variant">
                    <span className="w-2.5 h-2.5 rounded-sm bg-forest-surface-glass border border-dark-outline-variant inline-block" />
                    Wait
                  </span>
                  <span className="inline-flex items-center gap-1 text-dark-secondary">
                    <span className="w-2.5 h-2.5 rounded-sm bg-leaf-green inline-block" />
                    Good
                  </span>
                  <span className="inline-flex items-center gap-1 text-harvest-gold">
                    <span className="w-2.5 h-2.5 rounded-sm bg-harvest-gold inline-block" />
                    Best
                  </span>
                </div>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {HEATMAP_WEEKS.map((w) => (
                  <div
                    key={w.week}
                    className={`rounded-xl p-gutter-md flex items-center justify-between ${w.style}`}
                  >
                    <div>
                      <p className="font-title text-title-md">{w.week}</p>
                      <p className={`font-label text-label-sm ${w.noteStyle}`}>{w.note}</p>
                    </div>
                    <span className={`font-mono text-mono-md tabular-nums ${w.priceStyle}`}>
                      {w.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </SurfaceReveal>
        </div>
      </section>

      {/* Recommended Crops (3 Cards) + Expandable "Why this advice?" */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
        <SurfaceReveal className="flex flex-col gap-gutter-xs max-w-xl">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            Next Season Planning
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green">
            Recommended crops
          </h2>
        </SurfaceReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {RECOMMENDED_CROPS.map((crop) => (
            <StaggerItem key={crop.name} className="flex">
              <TiltCard className="w-full flex">
                <Card variant="interactive" className="w-full justify-between">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span
                        className={`w-11 h-11 rounded-xl flex items-center justify-center text-headline-md shrink-0 ${crop.iconBox}`}
                        aria-hidden="true"
                      >
                        {crop.emoji}
                      </span>
                      <div>
                        <h3 className="font-title text-title-lg text-forest-green">{crop.name}</h3>
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          {crop.duration}
                        </p>
                      </div>
                    </div>

                    {/* Suitability Score Ring */}
                    <div
                      className="relative w-14 h-14 flex items-center justify-center shrink-0"
                      aria-label={`${crop.score}% suitability`}
                    >
                      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                        <circle
                          cx="28"
                          cy="28"
                          r="22"
                          fill="none"
                          stroke="#E7E2D6"
                          strokeWidth="5"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r="22"
                          fill="none"
                          stroke={crop.ringColor}
                          strokeWidth="5"
                          strokeDasharray="138.2"
                          strokeDashoffset={crop.dashOffset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute font-mono text-label-sm text-forest-green tabular-nums">
                        {crop.score}%
                      </span>
                    </div>
                  </header>

                  <div className="bg-light-surface-container-low rounded-xl p-gutter-md flex items-center justify-between">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Expected profit / acre
                    </span>
                    <span className="font-mono text-mono-md text-forest-green tabular-nums">
                      {crop.profit}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {crop.reason}
                  </p>
                </Card>
              </TiltCard>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Expandable "Why this advice?" Section */}
        <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/40 cream-shadow overflow-hidden">
          <button
            type="button"
            aria-expanded={whyOpen}
            aria-controls="why-panel"
            onClick={() => setWhyOpen((prev) => !prev)}
            className="w-full p-gutter-lg flex items-center justify-between gap-gutter-md text-left hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="w-10 h-10 rounded-xl bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                <Brain className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-headline-md text-forest-green">
                  Why this advice?
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  See the mandi arrivals, weather, and soil data behind this recommendation
                </p>
              </div>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-forest-green transition-transform duration-state-change ${
                whyOpen ? "rotate-180" : "rotate-0"
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {whyOpen && (
              <motion.div
                id="why-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-light-outline-variant/40 grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  {WHY_POINTS.map((point) => (
                    <div key={point.title} className="p-gutter-md rounded-xl bg-light-surface-container-low">
                      <p className="font-title text-title-md text-forest-green">{point.title}</p>
                      <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                        {point.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
