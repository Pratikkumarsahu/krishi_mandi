"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, Zap } from "lucide-react";
import { Badge, LiveDotBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SurfaceReveal } from "@/components/ui/motion-primitives";
import { TiltCard } from "@/components/ui/tilt-card";
import { HarvestIllustration } from "@/components/cards/HarvestIllustration";

const CROP_CARDS = [
  {
    key: "wheat",
    title: "🌾 Wheat (Sharbati)",
    mandi: "Sehore Mandi • 18 km",
    delta: "+4.2%",
    positive: true,
    price: "₹2,640 / qtl",
    sub: "Modal: ₹2,510 • Max: ₹2,780",
  },
  {
    key: "onion",
    title: "🧅 Red Onion",
    mandi: "Lasalgaon • 24 km",
    delta: "+6.8%",
    positive: true,
    price: "₹3,120 / qtl",
    sub: "Modal: ₹2,950 • Max: ₹3,300",
  },
  {
    key: "soybean",
    title: "🌱 Soybean (Yellow)",
    mandi: "Indore Mandi • 12 km",
    delta: "-0.9%",
    positive: false,
    price: "₹4,780 / qtl",
    sub: "Modal: ₹4,650 • Max: ₹4,920",
  },
  {
    key: "tomato",
    title: "🍅 Hybrid Tomato",
    mandi: "Azadpur • 14 km",
    delta: "+3.1%",
    positive: true,
    price: "₹2,190 / qtl",
    sub: "Modal: ₹2,040 • Max: ₹2,350",
  },
];

const FILTERS = [
  { key: "all", label: "All Crops" },
  { key: "wheat", label: "🌾 Wheat" },
  { key: "onion", label: "🧅 Onion" },
  { key: "soybean", label: "🌱 Soybean" },
  { key: "tomato", label: "🍅 Tomato" },
];

const MOMENTUM_BARS = [
  { day: "Mon", height: "h-20", color: "bg-forest-green/35", active: false },
  { day: "Tue", height: "h-24", color: "bg-forest-green/45", active: false },
  { day: "Wed", height: "h-28", color: "bg-forest-green/60", active: false },
  { day: "Thu", height: "h-24", color: "bg-leaf-green/75", active: false },
  { day: "Fri", height: "h-32", color: "bg-leaf-green", active: false },
  { day: "Sat", height: "h-36", color: "bg-harvest-gold/80", active: false },
  { day: "Today", height: "h-40 shadow-sm", color: "bg-harvest-gold", active: true },
];

const NEARBY_MANDIS = [
  {
    name: "Indore Krishi Mandi",
    desc: "12 km away • 48 active crop lots • Gate open till 6:30 PM",
  },
  {
    name: "Sehore Grain Market",
    desc: "18 km away • Best Wheat & Chana bids • E-auction live",
  },
  {
    name: "Lasalgaon Onion Yard",
    desc: "24 km away • 312 trucks arrived • High buyer turnout",
  },
];

export default function OverviewPage() {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const visibleCrops = CROP_CARDS.filter((card) => {
    const matchesFilter = filter === "all" || card.key === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q || card.title.toLowerCase().includes(q) || card.mandi.toLowerCase().includes(q);
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="flex flex-col">
      {/* Dark Forest Green Hero Section */}
      <section className="relative overflow-hidden bg-forest-green text-on-forest-green grain-overlay">
        <div className="gold-glow absolute -top-24 right-0 w-96 h-96 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center relative z-10">
          <SurfaceReveal className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <LiveDotBadge label="Live rates from 1,240+ Indian Mandis • Updated 8m ago" />

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-forest-green text-balance">
              Know today&apos;s best <span className="text-harvest-gold">mandi price</span> before
              you load your tractor.
            </h1>

            <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
              Compare live quintal rates across nearby markets, track 14-day price trends, and get
              clear AI advice on whether to sell today or hold for a better rate.
            </p>

            {/* Quick Mandi & Crop Search Bar */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="glass-panel rounded-2xl p-gutter-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm max-w-2xl"
            >
              <label className="flex-1 flex items-center gap-gutter-sm px-gutter-md py-2 bg-dark-surface-container-lowest/70 rounded-xl border border-dark-outline-variant/60">
                <Search className="w-5 h-5 text-harvest-gold shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search crop or mandi (e.g. Wheat, Azadpur, Indore)"
                  className="w-full bg-transparent border-0 p-0 text-body-md text-on-forest-green placeholder:text-dark-on-surface-variant/70 focus:outline-none"
                />
              </label>
              <Button type="submit" variant="harvestTile" size="tile">
                <Zap className="w-4 h-4" aria-hidden="true" />
                <span>Check Today&apos;s Rates</span>
              </Button>
            </form>

            {/* Hero Highlight Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-sm max-w-xl">
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-mono text-mono-lg text-harvest-gold tabular-nums">₹2,640</p>
                <p className="font-label text-label-sm text-dark-on-surface-variant">
                  Top Wheat / qtl
                </p>
              </div>
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-mono text-mono-lg text-dark-secondary tabular-nums">+6.8%</p>
                <p className="font-label text-label-sm text-dark-on-surface-variant">
                  Onion 7d Surge
                </p>
              </div>
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-mono text-mono-lg text-on-forest-green tabular-nums">12 km</p>
                <p className="font-label text-label-sm text-dark-on-surface-variant">
                  Nearest Mandi
                </p>
              </div>
            </div>
          </SurfaceReveal>

          {/* Hero Right: 3D Harvest Visual + Floating Glassmorphic AI Card */}
          <SurfaceReveal delay={0.08} className="lg:col-span-5 relative flex flex-col items-center">
            <div className="relative w-full rounded-2xl overflow-hidden border border-harvest-gold/25 shadow-2xl bg-dark-surface-container-low">
              <HarvestIllustration variant="sun" className="h-72 md:h-80" />
              <div className="glass-panel rounded-xl p-gutter-md m-gutter-md -mt-12 relative z-10 shadow-xl">
                <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-harvest-gold">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    Krishi AI Advisor
                  </span>
                  <Badge variant="darkPositive">Sell Signal</Badge>
                </div>
                <p className="font-body text-body-md text-on-forest-green text-pretty">
                  🌾 Wheat (Sharbati) at Sehore Mandi is ₹145 above MSP today. Good window to sell
                  70% of your lot.
                </p>
              </div>
            </div>
          </SurfaceReveal>
        </div>
      </section>

      {/* Warm Cream Content Section: Bento Grid Overview */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
        {/* Section Header + Crop Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-secondary uppercase">
              Today&apos;s Live Mandi Board
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
              Top crops &amp; nearby market rates
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist" aria-label="Filter crops">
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
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bento Grid: Live Crop Price Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {visibleCrops.map((card) => (
            <TiltCard key={card.key} className="flex">
              <Card variant="interactive" className="w-full justify-between">
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 className="font-title text-title-md text-forest-green">{card.title}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {card.mandi}
                    </p>
                  </div>
                  <Badge variant={card.positive ? "positive" : "negative"}>{card.delta}</Badge>
                </header>
                <div>
                  <p className="font-mono text-mono-lg text-forest-green tabular-nums">
                    {card.price}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                    {card.sub}
                  </p>
                </div>
              </Card>
            </TiltCard>
          ))}
        </div>

        {/* Bento Row 2: Price Trends Card (7 cols) + AI Crop & Selling Insights Card (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <Card variant="elevated" className="lg:col-span-7 justify-between gap-gutter-lg">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <span className="font-label text-label-sm text-light-secondary">
                  7-Day Price Momentum
                </span>
                <h3 className="font-headline text-headline-md text-forest-green">
                  🌾 Wheat vs 🧅 Onion Trend
                </h3>
              </div>
              <Badge variant="clay" className="font-label self-start">
                Rabi Season Peak
              </Badge>
            </header>

            <div className="bg-light-surface-container-low rounded-xl p-gutter-md">
              <div className="grid grid-cols-7 gap-gutter-sm items-end h-44 pt-gutter-md">
                {MOMENTUM_BARS.map((bar) => (
                  <div key={bar.day} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div className={`w-full max-w-10 rounded-t-lg ${bar.color} ${bar.height}`} />
                    <span
                      className={`font-label text-label-sm ${
                        bar.active ? "text-forest-green font-bold" : "text-light-on-surface-variant"
                      }`}
                    >
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Arrivals dropped 11% this week, pushing regional bids up by ₹110–₹180/qtl.
              </p>
              <Link
                href="/trends"
                className="inline-flex items-center gap-1 font-label text-label-lg text-forest-green hover:text-light-secondary transition-colors"
              >
                <span>Full Analytics</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </footer>
          </Card>

          <Card variant="featured" className="lg:col-span-5 justify-between gap-gutter-lg">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-harvest-gold">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  AI Selling Strategy
                </span>
                <h3 className="font-headline text-headline-md text-on-forest-green mt-1">
                  Hold Onion, Sell Wheat
                </h3>
              </div>
              <Badge variant="glass" className="py-1 px-3">
                High Confidence
              </Badge>
            </header>

            <div className="flex flex-col gap-gutter-md">
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-title text-title-md text-harvest-gold">🌾 Wheat (Sharbati)</p>
                <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                  Sell now at Sehore Mandi. Millers are paying a ₹145/qtl premium above MSP before
                  Friday&apos;s rain forecast.
                </p>
              </div>
              <div className="glass-panel rounded-xl p-gutter-md">
                <p className="font-title text-title-md text-dark-secondary">🧅 Red Onion</p>
                <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                  Hold 4–5 days if dry-stored. Export demand from Mumbai port is lifting Lasalgaon
                  rates.
                </p>
              </div>
            </div>

            <footer className="pt-gutter-sm border-t border-dark-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                Updated with weather &amp; arrivals
              </span>
              <Link
                href="/insights"
                className={buttonVariants({ variant: "harvest", size: "pill" })}
              >
                <span>Get Custom Advice</span>
              </Link>
            </footer>
          </Card>
        </div>

        {/* Bento Row 3: Nearby Mandis */}
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-headline-md text-forest-green">
              Nearby Mandis Open Today
            </h3>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Sorted by distance
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {NEARBY_MANDIS.map((mandi) => (
              <Link key={mandi.name} href="/trends" className="flex">
                <Card variant="interactive" className="w-full justify-between gap-gutter-sm">
                  <header className="flex items-center justify-between">
                    <h4 className="font-title text-title-lg text-forest-green">{mandi.name}</h4>
                    <ArrowRight className="w-5 h-5 text-forest-green shrink-0" aria-hidden="true" />
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {mandi.desc}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
