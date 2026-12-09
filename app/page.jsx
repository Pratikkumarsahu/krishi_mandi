"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Calculator,
  CircleDollarSign,
  Leaf,
  MapPin,
  Store,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge, LiveDotBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StaggerGrid, StaggerItem, SurfaceReveal } from "@/components/ui/motion-primitives";
import { NumberTicker } from "@/components/ui/number-ticker";
import { TiltCard } from "@/components/ui/tilt-card";
import { HeroWheatStage } from "@/components/three/HeroWheatStage";
import { useTranslation } from "@/components/LanguageProvider";

const TICKER_ITEMS = [
  { key: "landing.tickerWheat", price: "₹2,640", direction: "up", tone: "text-dark-secondary" },
  { key: "landing.tickerRice", price: "₹4,180", direction: "up", tone: "text-dark-secondary" },
  { key: "landing.tickerCotton", price: "₹7,320", direction: "down", tone: "text-soft-clay" },
  { key: "landing.tickerMustard", price: "₹5,890", direction: "up", tone: "text-harvest-gold" },
];

const STATS = [
  {
    value: 1240,
    suffix: "+",
    labelKey: "landing.statMandis",
    icon: Store,
    iconBox: "bg-light-primary-container text-light-on-primary-container",
  },
  {
    value: 85,
    suffix: "+",
    labelKey: "landing.statCrops",
    icon: Leaf,
    iconBox: "bg-light-tertiary-container text-light-on-tertiary-container",
  },
  {
    value: 480,
    suffix: "K+",
    labelKey: "landing.statFarmers",
    icon: Users,
    iconBox: "bg-soft-clay-tint text-on-soft-clay",
  },
];

const STEPS = [
  {
    step: "1",
    badgeClass: "bg-forest-green text-harvest-gold",
    titleKey: "landing.step1Title",
    descKey: "landing.step1Desc",
  },
  {
    step: "2",
    badgeClass: "bg-forest-green text-harvest-gold",
    titleKey: "landing.step2Title",
    descKey: "landing.step2Desc",
  },
  {
    step: "3",
    badgeClass: "bg-harvest-gold text-on-harvest-gold",
    titleKey: "landing.step3Title",
    descKey: "landing.step3Desc",
  },
];

const TESTIMONIALS = [
  {
    quoteKey: "landing.t1Quote",
    nameKey: "landing.t1Name",
    locationKey: "landing.t1Location",
    badgeKey: "landing.t1Badge",
    badgeVariant: "positive",
  },
  {
    quoteKey: "landing.t2Quote",
    nameKey: "landing.t2Name",
    locationKey: "landing.t2Location",
    badgeKey: "landing.t2Badge",
    badgeVariant: "clay",
  },
  {
    quoteKey: "landing.t3Quote",
    nameKey: "landing.t3Name",
    locationKey: "landing.t3Location",
    badgeKey: "landing.t3Badge",
    badgeVariant: "tertiary",
  },
];

export default function LandingPage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col">
      {/* Dark Forest Green Hero */}
      <section className="relative overflow-hidden bg-forest-green text-on-forest-green grain-overlay">
        <div className="gold-glow absolute -top-20 right-12 w-96 h-96 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center relative z-10">
          <SurfaceReveal className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <LiveDotBadge label={t("landing.liveDotBadge")} />

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-forest-green text-balance">
              {t("landing.heroTitleStart")}
              <span className="text-harvest-gold">{t("landing.heroTitleHighlight")}</span>
            </h1>

            <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
              {t("landing.heroSubtitle")}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link href="/auth" prefetch={false} className={buttonVariants({ variant: "harvest", size: "pill" })}>
                <span>{t("landing.getStarted")}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link href="/overview" className={buttonVariants({ variant: "glass", size: "pill" })}>
                <BarChart3 className="w-4 h-4 text-harvest-gold" aria-hidden="true" />
                <span>{t("landing.seeLivePrices")}</span>
              </Link>
            </div>
          </SurfaceReveal>

          <SurfaceReveal delay={0.08} className="lg:col-span-6 flex items-center justify-center">
            <HeroWheatStage />
          </SurfaceReveal>
        </div>
      </section>

      {/* Live Price Ticker Strip */}
      <section
        aria-label={t("landing.tickerAria")}
        className="bg-dark-surface-container-low text-on-forest-green border-y border-dark-outline-variant/60"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {TICKER_ITEMS.map((item) => (
            <div
              key={item.key}
              className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-2.5 rounded-xl glass-panel min-w-0"
            >
              <span className="font-title text-title-md text-on-forest-green">{t(item.key)}</span>
              <span
                className={`inline-flex items-center gap-1 font-mono text-mono-md tabular-nums shrink-0 ${item.tone}`}
              >
                {item.price}
                {item.direction === "up" ? (
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <TrendingDown className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Animated Stats Row */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin pt-gutter-xl md:pt-section">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <StaggerItem key={stat.labelKey}>
                <Card
                  variant="elevated"
                  className="flex-row items-center justify-between gap-gutter-md"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-display-md-mobile md:text-display-md text-forest-green">
                      <NumberTicker value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="font-title text-title-md text-light-on-surface-variant">
                      {t(stat.labelKey)}
                    </p>
                  </div>
                  <span
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${stat.iconBox}`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Bento Grid of 4 Features */}
      <section
        id="features"
        className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl"
      >
        <SurfaceReveal className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            {t("landing.featuresEyebrow")}
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
            {t("landing.featuresHeading")}
          </h2>
        </SurfaceReveal>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Feature 1: Live Prices (7 cols) */}
          <TiltCard className="md:col-span-7 flex">
            <Card variant="interactive" className="w-full justify-between gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <Badge variant="positive" className="font-label">
                    {t("landing.f1Badge")}
                  </Badge>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    {t("landing.f1Title")}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
                    {t("landing.f1Desc")}
                  </p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shrink-0">
                  <CircleDollarSign className="w-6 h-6" aria-hidden="true" />
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md bg-light-surface-container-low rounded-xl p-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-title text-title-md text-forest-green">
                    {t("landing.f1Wheat")}
                  </span>
                  <span className="font-mono text-mono-md text-forest-green tabular-nums">
                    ₹2,640{t("common.perQtl")}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-title text-title-md text-forest-green">
                    {t("landing.f1Mustard")}
                  </span>
                  <span className="font-mono text-mono-md text-forest-green tabular-nums">
                    ₹5,890{t("common.perQtl")}
                  </span>
                </div>
              </div>
            </Card>
          </TiltCard>

          {/* Feature 2: Trends (5 cols) */}
          <TiltCard className="md:col-span-5 flex">
            <Card variant="interactive" className="w-full justify-between gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <Badge variant="clay" className="font-label">
                    {t("landing.f2Badge")}
                  </Badge>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    {t("landing.f2Title")}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {t("landing.f2Desc")}
                  </p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <TrendingUp className="w-6 h-6" aria-hidden="true" />
                </span>
              </div>

              <div className="flex items-end gap-gutter-xs h-16 bg-light-surface-container-low rounded-xl px-gutter-md py-gutter-sm">
                <div className="flex-1 bg-forest-green/35 rounded-t h-6" />
                <div className="flex-1 bg-forest-green/50 rounded-t h-8" />
                <div className="flex-1 bg-leaf-green/75 rounded-t h-10" />
                <div className="flex-1 bg-leaf-green rounded-t h-12" />
                <div className="flex-1 bg-harvest-gold rounded-t h-14" />
              </div>
            </Card>
          </TiltCard>

          {/* Feature 3: Nearby Markets (5 cols) */}
          <TiltCard className="md:col-span-5 flex">
            <Card variant="interactive" className="w-full justify-between gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <Badge variant="tertiary" className="font-label">
                    {t("landing.f3Badge")}
                  </Badge>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    {t("landing.f3Title")}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {t("landing.f3Desc")}
                  </p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" aria-hidden="true" />
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 bg-light-surface-container-low rounded-xl p-gutter-md">
                <span className="font-title text-title-md text-forest-green">
                  {t("landing.f3Mandi")}
                </span>
                <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                  {t("common.kmAway", { km: 12 })}
                </span>
              </div>
            </Card>
          </TiltCard>

          {/* Feature 4: AI Advice (7 cols, Dark Forest Green Accent Card) */}
          <TiltCard className="md:col-span-7 flex">
            <Card variant="featured" className="w-full justify-between gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <Badge variant="glass" className="font-label py-1 px-3">
                    {t("landing.f4Badge")}
                  </Badge>
                  <h3 className="font-headline text-headline-md text-on-forest-green">
                    {t("landing.f4Title")}
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant max-w-md text-pretty">
                    {t("landing.f4Desc")}
                  </p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shrink-0">
                  <Bot className="w-6 h-6" aria-hidden="true" />
                </span>
              </div>

              <div className="glass-panel rounded-xl p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <p className="font-body text-body-md text-on-forest-green">{t("landing.f4Quote")}</p>
                <Badge variant="darkPositive" className="shrink-0 self-start sm:self-auto px-3 py-1">
                  {t("landing.f4Signal")}
                </Badge>
              </div>
            </Card>
          </TiltCard>

          {/* Feature 5: Profit Planner (Full-width 12 cols Bento Card) */}
          <TiltCard className="md:col-span-12 flex">
            <Card variant="interactive" className="w-full justify-between gap-gutter-lg">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
                <div className="flex items-start justify-between gap-gutter-md md:max-w-xl">
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <Badge variant="harvest" className="font-label">
                      {t("landing.f5Badge")}
                    </Badge>
                    <h3 className="font-headline text-headline-md text-forest-green">
                      {t("landing.f5Title")}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {t("landing.f5Desc")}
                    </p>
                  </div>
                  <span className="w-12 h-12 rounded-2xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shrink-0">
                    <Calculator className="w-6 h-6" aria-hidden="true" />
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                  <div className="grid grid-cols-2 gap-gutter-sm bg-light-surface-container-low rounded-xl p-gutter-sm">
                    <div className="px-gutter-sm py-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant block">
                        {t("landing.f5BreakEvenLabel")}
                      </span>
                      <span className="font-mono text-mono-md text-forest-green tabular-nums">
                        {t("landing.f5BreakEvenValue")}
                      </span>
                    </div>
                    <div className="px-gutter-sm py-1 border-l border-light-outline-variant/40">
                      <span className="font-label text-label-sm text-light-on-surface-variant block">
                        {t("landing.f5GainLabel")}
                      </span>
                      <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                        {t("landing.f5GainValue")}
                      </span>
                    </div>
                  </div>

                  <Link
                    href="/planner"
                    prefetch={false}
                    className={buttonVariants({ variant: "harvest", size: "pill" })}
                  >
                    <span>{t("landing.f5Cta")}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Card>
          </TiltCard>
        </div>
      </section>

      {/* How It Works: 3-Step Section */}
      <section
        id="how-it-works"
        className="bg-light-surface-container-low border-y border-light-outline-variant/50 py-gutter-xl md:py-section"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
          <SurfaceReveal className="flex flex-col gap-gutter-xs max-w-xl">
            <span className="font-label text-label-sm text-light-secondary uppercase">
              {t("landing.howEyebrow")}
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
              {t("landing.howHeading")}
            </h2>
          </SurfaceReveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {STEPS.map((item) => (
              <StaggerItem key={item.step} className="flex">
                <Card variant="elevated" className="w-full gap-gutter-md">
                  <span
                    className={`w-10 h-10 rounded-full font-mono text-mono-md flex items-center justify-center shrink-0 ${item.badgeClass}`}
                  >
                    {item.step}
                  </span>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    {t(item.titleKey)}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {t(item.descKey)}
                  </p>
                </Card>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
        <SurfaceReveal className="flex flex-col gap-gutter-xs max-w-xl">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            {t("landing.storiesEyebrow")}
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
            {t("landing.storiesHeading")}
          </h2>
        </SurfaceReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {TESTIMONIALS.map((item) => (
            <StaggerItem key={item.nameKey} className="flex">
              <Card
                variant="elevated"
                className="w-full justify-between gap-gutter-md"
              >
                <p className="font-body text-body-md text-on-warm-cream text-pretty">
                  {t(item.quoteKey)}
                </p>
                <footer className="pt-gutter-sm border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-forest-green">{t(item.nameKey)}</p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {t(item.locationKey)}
                    </p>
                  </div>
                  <Badge variant={item.badgeVariant} className="font-label">
                    {t(item.badgeKey)}
                  </Badge>
                </footer>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin pb-gutter-xl md:pb-section">
        <SurfaceReveal>
          <div className="rounded-2xl bg-forest-green text-on-forest-green p-gutter-xl md:p-section relative overflow-hidden grain-overlay flex flex-col md:flex-row md:items-center justify-between gap-gutter-xl shadow-2xl">
            <div className="gold-glow absolute -right-16 -top-16 w-80 h-80 pointer-events-none" />
            <div className="relative z-10 flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-label text-label-sm text-harvest-gold uppercase">
                {t("landing.ctaEyebrow")}
              </span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green text-balance">
                {t("landing.ctaTitle")}
              </h2>
              <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty">
                {t("landing.ctaSubtitle")}
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap items-center gap-gutter-md shrink-0">
              <Link href="/auth" prefetch={false} className={buttonVariants({ variant: "harvest", size: "pill" })}>
                <span>{t("landing.ctaBtn")}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </SurfaceReveal>
      </section>
    </div>
  );
}
