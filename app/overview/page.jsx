"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, Zap } from "lucide-react";
import { Badge, LiveDotBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NumberTicker } from "@/components/ui/number-ticker";
import { StaggerGrid, StaggerItem, SurfaceReveal } from "@/components/ui/motion-primitives";
import { HarvestIllustration } from "@/components/cards/HarvestIllustration";
import { PriceCard } from "@/components/cards/PriceCard";
import { useTranslation } from "@/components/LanguageProvider";

const CROP_CARDS = [
  {
    key: "wheat",
    titleKey: "overview.cardWheatTitle",
    mandiKey: "overview.cardWheatMandi",
    delta: "+4.2%",
    positive: true,
    price: 2640,
    subKey: "overview.cardWheatSub",
    keywords: "wheat sharbati sehore",
  },
  {
    key: "onion",
    titleKey: "overview.cardOnionTitle",
    mandiKey: "overview.cardOnionMandi",
    delta: "+6.8%",
    positive: true,
    price: 3120,
    subKey: "overview.cardOnionSub",
    keywords: "onion red lasalgaon",
  },
  {
    key: "soybean",
    titleKey: "overview.cardSoybeanTitle",
    mandiKey: "overview.cardSoybeanMandi",
    delta: "-0.9%",
    positive: false,
    price: 4780,
    subKey: "overview.cardSoybeanSub",
    keywords: "soybean yellow indore",
  },
  {
    key: "tomato",
    titleKey: "overview.cardTomatoTitle",
    mandiKey: "overview.cardTomatoMandi",
    delta: "+3.1%",
    positive: true,
    price: 2190,
    subKey: "overview.cardTomatoSub",
    keywords: "tomato hybrid azadpur",
  },
];

const FILTERS = [
  { key: "all", labelKey: "overview.filterAll" },
  { key: "wheat", labelKey: "overview.filterWheat" },
  { key: "onion", labelKey: "overview.filterOnion" },
  { key: "soybean", labelKey: "overview.filterSoybean" },
  { key: "tomato", labelKey: "overview.filterTomato" },
];

const MOMENTUM_BARS = [
  { dayKey: "overview.dayMon", height: "h-20", color: "bg-forest-green/35", active: false },
  { dayKey: "overview.dayTue", height: "h-24", color: "bg-forest-green/45", active: false },
  { dayKey: "overview.dayWed", height: "h-28", color: "bg-forest-green/60", active: false },
  { dayKey: "overview.dayThu", height: "h-24", color: "bg-leaf-green/75", active: false },
  { dayKey: "overview.dayFri", height: "h-32", color: "bg-leaf-green", active: false },
  { dayKey: "overview.daySat", height: "h-36", color: "bg-harvest-gold/80", active: false },
  { dayKey: "overview.dayToday", height: "h-40 shadow-sm", color: "bg-harvest-gold", active: true },
];

const NEARBY_MANDIS = [
  { nameKey: "overview.mandi1Name", descKey: "overview.mandi1Desc" },
  { nameKey: "overview.mandi2Name", descKey: "overview.mandi2Desc" },
  { nameKey: "overview.mandi3Name", descKey: "overview.mandi3Desc" },
];

export default function OverviewPage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const visibleCrops = CROP_CARDS.filter((card) => {
    const matchesFilter = filter === "all" || card.key === filter;
    const q = query.trim().toLowerCase();
    const localizedTitle = t(card.titleKey).toLowerCase();
    const localizedMandi = t(card.mandiKey).toLowerCase();
    const matchesQuery =
      !q ||
      localizedTitle.includes(q) ||
      localizedMandi.includes(q) ||
      card.keywords.includes(q);
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="flex flex-col">
      {/* Dark Forest Green Hero Section */}
      <section className="relative overflow-hidden bg-forest-green text-on-forest-green grain-overlay">
        <div className="gold-glow absolute -top-24 right-0 w-96 h-96 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center relative z-10">
          <SurfaceReveal className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <LiveDotBadge label={t("overview.liveDotBadge")} />

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-forest-green text-balance">
              {t("overview.heroTitleStart")}
              <span className="text-harvest-gold">{t("overview.heroTitleHighlight")}</span>
              {t("overview.heroTitleEnd")}
            </h1>

            <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
              {t("overview.heroSubtitle")}
            </p>

            {/* Quick Mandi & Crop Search Bar */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="glass-panel rounded-2xl p-gutter-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm max-w-2xl"
            >
              <label className="flex-1 flex items-center gap-gutter-sm px-gutter-md py-2 bg-dark-surface-container-lowest/70 rounded-xl border border-dark-outline-variant/60 min-w-0">
                <Search className="w-5 h-5 text-harvest-gold shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("overview.searchPlaceholder")}
                  className="w-full min-w-0 bg-transparent border-0 p-0 text-body-md text-on-forest-green placeholder:text-dark-on-surface-variant/70 focus:outline-none"
                />
              </label>
              <Button type="submit" variant="harvestTile" size="tile">
                <Zap className="w-4 h-4" aria-hidden="true" />
                <span>{t("overview.checkRatesBtn")}</span>
              </Button>
            </form>

            {/* Hero Highlight Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-sm max-w-xl">
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-mono text-mono-lg text-harvest-gold">
                  <NumberTicker value={2640} prefix="₹" />
                </p>
                <p className="font-label text-label-sm text-dark-on-surface-variant">
                  {t("overview.statWheatLabel")}
                </p>
              </div>
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-mono text-mono-lg text-dark-secondary tabular-nums">+6.8%</p>
                <p className="font-label text-label-sm text-dark-on-surface-variant">
                  {t("overview.statOnionLabel")}
                </p>
              </div>
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-mono text-mono-lg text-on-forest-green">
                  <NumberTicker value={12} suffix={` ${t("common.kmShort")}`} />
                </p>
                <p className="font-label text-label-sm text-dark-on-surface-variant">
                  {t("overview.statNearestLabel")}
                </p>
              </div>
            </div>
          </SurfaceReveal>

          {/* Hero Right: Visual + Floating Glassmorphic AI Card */}
          <SurfaceReveal delay={0.08} className="lg:col-span-5 relative flex flex-col items-center">
            <div className="relative w-full rounded-2xl overflow-hidden border border-harvest-gold/25 shadow-2xl bg-dark-surface-container-low">
              <HarvestIllustration variant="sun" className="h-72 md:h-80" />
              <div className="glass-panel rounded-xl p-gutter-md m-gutter-md -mt-12 relative z-10 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-xs">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-harvest-gold">
                    <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {t("overview.aiAdvisorTitle")}
                  </span>
                  <Badge variant="darkPositive">{t("overview.sellSignal")}</Badge>
                </div>
                <p className="font-body text-body-md text-on-forest-green text-pretty">
                  {t("overview.aiAdvisorBody")}
                </p>
              </div>
            </div>
          </SurfaceReveal>
        </div>
      </section>

      {/* Warm Cream Content Section */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
        <SurfaceReveal className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-secondary uppercase">
              {t("overview.boardEyebrow")}
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
              {t("overview.boardHeading")}
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="tablist"
            aria-label={t("overview.filterAria")}
          >
            {FILTERS.map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.key)}
                  className={`px-gutter-md py-2 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                    active
                      ? "bg-forest-green text-on-forest-green"
                      : "bg-light-surface-container-lowest text-forest-green border border-light-outline-variant hover:bg-light-surface-container"
                  }`}
                >
                  {t(item.labelKey)}
                </button>
              );
            })}
          </div>
        </SurfaceReveal>

        {/* Bento Grid: 4 Live Crop Price Cards with 3D Tilt + NumberTicker */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {visibleCrops.map((card) => (
            <StaggerItem key={card.key} className="flex">
              <PriceCard
                title={t(card.titleKey)}
                subtitle={t(card.mandiKey)}
                price={card.price}
                priceSuffix={t("common.perQtlSpaced")}
                delta={card.delta}
                positive={card.positive}
                note={t(card.subKey)}
                className="w-full"
              />
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Bento Row 2 */}
        <SurfaceReveal className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <Card variant="elevated" className="lg:col-span-7 justify-between gap-gutter-lg">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <span className="font-label text-label-sm text-light-secondary">
                  {t("overview.momentumEyebrow")}
                </span>
                <h3 className="font-headline text-headline-md text-forest-green">
                  {t("overview.momentumHeading")}
                </h3>
              </div>
              <Badge variant="clay" className="font-label self-start">
                {t("overview.rabiPeakBadge")}
              </Badge>
            </header>

            <div className="bg-light-surface-container-low rounded-xl p-gutter-md">
              <div className="grid grid-cols-7 gap-gutter-xs sm:gap-gutter-sm items-end h-44 pt-gutter-md">
                {MOMENTUM_BARS.map((bar) => (
                  <div
                    key={bar.dayKey}
                    className="flex flex-col items-center gap-1 h-full justify-end min-w-0"
                  >
                    <div className={`w-full max-w-10 rounded-t-lg ${bar.color} ${bar.height}`} />
                    <span
                      className={`font-label text-label-sm text-center truncate max-w-full ${
                        bar.active ? "text-forest-green font-bold" : "text-light-on-surface-variant"
                      }`}
                    >
                      {t(bar.dayKey)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t("overview.momentumSummary")}
              </p>
              <Link
                href="/trends"
                className="inline-flex items-center gap-1 font-label text-label-lg text-forest-green hover:text-light-secondary transition-colors"
              >
                <span>{t("overview.fullAnalytics")}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </footer>
          </Card>

          <Card variant="featured" className="lg:col-span-5 justify-between gap-gutter-lg">
            <header className="flex flex-wrap items-start justify-between gap-gutter-sm">
              <div>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-harvest-gold">
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {t("overview.strategyEyebrow")}
                </span>
                <h3 className="font-headline text-headline-md text-on-forest-green mt-1">
                  {t("overview.strategyHeading")}
                </h3>
              </div>
              <Badge variant="glass" className="py-1 px-3">
                {t("overview.highConfidenceBadge")}
              </Badge>
            </header>

            <div className="flex flex-col gap-gutter-md">
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-title text-title-md text-harvest-gold">
                  {t("overview.strategyWheatTitle")}
                </p>
                <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                  {t("overview.strategyWheatDesc")}
                </p>
              </div>
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-title text-title-md text-dark-secondary">
                  {t("overview.strategyOnionTitle")}
                </p>
                <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                  {t("overview.strategyOnionDesc")}
                </p>
              </div>
            </div>

            <footer className="pt-gutter-sm border-t border-dark-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                {t("overview.strategyUpdated")}
              </span>
              <Link href="/insights" className={buttonVariants({ variant: "harvest", size: "pill" })}>
                <span>{t("overview.getCustomAdvice")}</span>
              </Link>
            </footer>
          </Card>
        </SurfaceReveal>

        {/* Bento Row 3 */}
        <SurfaceReveal className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-headline-md text-forest-green">
              {t("overview.nearbyHeading")}
            </h3>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {t("overview.sortedByDistance")}
            </span>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {NEARBY_MANDIS.map((mandi) => (
              <StaggerItem key={mandi.nameKey} className="flex">
                <Link href="/trends" className="flex w-full">
                  <Card variant="interactive" className="w-full justify-between gap-gutter-sm">
                    <header className="flex items-center justify-between gap-2">
                      <h4 className="font-title text-title-lg text-forest-green">
                        {t(mandi.nameKey)}
                      </h4>
                      <ArrowRight className="w-5 h-5 text-forest-green shrink-0" aria-hidden="true" />
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {t(mandi.descKey)}
                    </p>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </SurfaceReveal>
      </section>
    </div>
  );
}
