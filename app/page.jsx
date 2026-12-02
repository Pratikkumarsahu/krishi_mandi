"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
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

const TICKER_ITEMS = [
  { crop: "🌾 Wheat", price: "₹2,640", direction: "up", tone: "text-dark-secondary" },
  { crop: "🍚 Rice (Basmati)", price: "₹4,180", direction: "up", tone: "text-dark-secondary" },
  { crop: "☁️ Cotton", price: "₹7,320", direction: "down", tone: "text-soft-clay" },
  { crop: "🌼 Mustard", price: "₹5,890", direction: "up", tone: "text-harvest-gold" },
];

const STATS = [
  {
    value: 1240,
    suffix: "+",
    label: "Mandis Covered",
    icon: Store,
    iconBox: "bg-light-primary-container text-light-on-primary-container",
  },
  {
    value: 85,
    suffix: "+",
    label: "Crops Tracked",
    icon: Leaf,
    iconBox: "bg-light-tertiary-container text-light-on-tertiary-container",
  },
  {
    value: 480,
    suffix: "K+",
    label: "Farmers Helped",
    icon: Users,
    iconBox: "bg-soft-clay-tint text-on-soft-clay",
  },
];

const STEPS = [
  {
    step: "1",
    badgeClass: "bg-forest-green text-harvest-gold",
    title: "Pick your crop & district",
    desc: "Select Wheat, Rice, Cotton, Mustard, or 80+ other crops and see every open mandi within your driving radius.",
  },
  {
    step: "2",
    badgeClass: "bg-forest-green text-harvest-gold",
    title: "Compare rates & trends",
    desc: "Check live modal prices against 14-day averages so you immediately spot which market is paying a fair premium.",
  },
  {
    step: "3",
    badgeClass: "bg-harvest-gold text-on-harvest-gold",
    title: "Sell with AI confidence",
    desc: "Follow clear sell-or-hold alerts backed by arrival volumes and weather, and lock in higher profit per quintal.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      '"I checked Sehore rates on Krishi Mandi before loading my trolley and earned ₹160 more per quintal on my Sharbati wheat."',
    name: "Ramesh Patidar",
    location: "Sehore, Madhya Pradesh",
    badge: "🌾 Wheat",
    badgeVariant: "positive",
  },
  {
    quote:
      '"The AI hold alert told me Lasalgaon arrivals were dipping. Waiting four days gave me ₹280/qtl extra on my onion lot."',
    name: "Suresh Deshmukh",
    location: "Nashik, Maharashtra",
    badge: "🧅 Onion",
    badgeVariant: "clay",
  },
  {
    quote:
      '"Simple numbers, big text, and zero confusion. Even my father checks mustard rates every morning at 7 AM."',
    name: "Harpreet Singh",
    location: "Karnal, Haryana",
    badge: "🌼 Mustard",
    badgeVariant: "tertiary",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Dark Forest Green Hero */}
      <section className="relative overflow-hidden bg-forest-green text-on-forest-green grain-overlay">
        <div className="gold-glow absolute -top-20 right-12 w-96 h-96 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center relative z-10">
          <SurfaceReveal className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <LiveDotBadge label="Trusted across 1,240+ Indian Mandis" />

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-forest-green text-balance">
              Know your price. <span className="text-harvest-gold">Grow your profit.</span>
            </h1>

            <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
              Check live mandi rates, spot 14-day price trends, compare nearby markets, and get
              simple AI selling advice—all built for Indian farmers.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link href="/auth" className={buttonVariants({ variant: "harvest", size: "pill" })}>
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link href="/overview" className={buttonVariants({ variant: "glass", size: "pill" })}>
                <BarChart3 className="w-4 h-4 text-harvest-gold" aria-hidden="true" />
                <span>See Live Prices</span>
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
        aria-label="Live Crop Price Ticker"
        className="bg-dark-surface-container-low text-on-forest-green border-y border-dark-outline-variant/60"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {TICKER_ITEMS.map((item) => (
            <div
              key={item.crop}
              className="flex items-center justify-between gap-gutter-sm px-gutter-md py-2.5 rounded-xl glass-panel"
            >
              <span className="font-title text-title-md text-on-forest-green">{item.crop}</span>
              <span
                className={`inline-flex items-center gap-1 font-mono text-mono-md tabular-nums ${item.tone}`}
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
              <StaggerItem key={stat.label}>
                <Card
                  variant="elevated"
                  className="flex-row items-center justify-between gap-gutter-md"
                >
                  <div>
                    <p className="font-mono text-display-md-mobile md:text-display-md text-forest-green">
                      <NumberTicker value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="font-title text-title-md text-light-on-surface-variant">
                      {stat.label}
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
            Built for Every Harvest
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
            Four tools to sell at the right time &amp; place
          </h2>
        </SurfaceReveal>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Feature 1: Live Prices (7 cols) */}
          <TiltCard className="md:col-span-7 flex">
            <Card variant="interactive" className="w-full justify-between gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <Badge variant="positive" className="font-label">
                    Real-time Feed
                  </Badge>
                  <h3 className="font-headline text-headline-md text-forest-green">Live Prices</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
                    See today&apos;s minimum, modal, and maximum quintal rates directly from APMC
                    yards before middlemen quote you a price.
                  </p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shrink-0">
                  <CircleDollarSign className="w-6 h-6" aria-hidden="true" />
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md bg-light-surface-container-low rounded-xl p-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-forest-green">🌾 Wheat</span>
                  <span className="font-mono text-mono-md text-forest-green tabular-nums">
                    ₹2,640/qtl
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-forest-green">🌼 Mustard</span>
                  <span className="font-mono text-mono-md text-forest-green tabular-nums">
                    ₹5,890/qtl
                  </span>
                </div>
              </div>
            </Card>
          </TiltCard>

          {/* Feature 2: Trends (5 cols) */}
          <TiltCard className="md:col-span-5 flex">
            <Card variant="interactive" className="w-full justify-between gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <Badge variant="clay" className="font-label">
                    14-Day History
                  </Badge>
                  <h3 className="font-headline text-headline-md text-forest-green">Price Trends</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Spot rising demand early with simple 7-day and 30-day price movement charts.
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
                <div className="flex flex-col gap-gutter-xs">
                  <Badge variant="tertiary" className="font-label">
                    Distance &amp; Gate Hours
                  </Badge>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    Nearby Markets
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Compare mandis within 50 km so extra tractor fuel never eats into a slightly
                    higher bid.
                  </p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" aria-hidden="true" />
                </span>
              </div>

              <div className="flex items-center justify-between bg-light-surface-container-low rounded-xl p-gutter-md">
                <span className="font-title text-title-md text-forest-green">Indore Mandi</span>
                <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                  12 km away
                </span>
              </div>
            </Card>
          </TiltCard>

          {/* Feature 4: AI Advice (7 cols, Dark Forest Green Accent Card) */}
          <TiltCard className="md:col-span-7 flex">
            <Card variant="featured" className="w-full justify-between gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <Badge variant="glass" className="font-label py-1 px-3">
                    Smart Sell / Hold
                  </Badge>
                  <h3 className="font-headline text-headline-md text-on-forest-green">
                    AI Crop &amp; Selling Advice
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant max-w-md text-pretty">
                    Plain-language guidance combining mandi arrivals, weather forecasts, and MSP
                    benchmarks so you know when to sell or hold.
                  </p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shrink-0">
                  <Bot className="w-6 h-6" aria-hidden="true" />
                </span>
              </div>

              <div className="glass-panel rounded-xl p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <p className="font-body text-body-md text-on-forest-green">
                  🌾 &quot;Wheat bids at Sehore are ₹145 above MSP—good window to sell 70%
                  today.&quot;
                </p>
                <Badge variant="darkPositive" className="shrink-0 self-start sm:self-auto px-3 py-1">
                  Sell Signal
                </Badge>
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
              Simple 3-Step Flow
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
              How Krishi Mandi works
            </h2>
          </SurfaceReveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {STEPS.map((item) => (
              <StaggerItem key={item.step} className="flex">
                <Card variant="elevated" className="w-full gap-gutter-md">
                  <span
                    className={`w-10 h-10 rounded-full font-mono text-mono-md flex items-center justify-center ${item.badgeClass}`}
                  >
                    {item.step}
                  </span>
                  <h3 className="font-headline text-headline-md text-forest-green">{item.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {item.desc}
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
            Farmer Stories
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
            Trusted in mandis across India
          </h2>
        </SurfaceReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {TESTIMONIALS.map((item) => (
            <StaggerItem key={item.name} className="flex">
              <Card
                variant="elevated"
                className="w-full justify-between gap-gutter-md"
              >
                <p className="font-body text-body-md text-on-warm-cream text-pretty">
                  {item.quote}
                </p>
                <footer className="pt-gutter-sm border-t border-light-outline-variant/40 flex items-center justify-between gap-gutter-sm">
                  <div>
                    <p className="font-title text-title-md text-forest-green">{item.name}</p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {item.location}
                    </p>
                  </div>
                  <Badge variant={item.badgeVariant} className="font-label">
                    {item.badge}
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
                Free for Indian Farmers
              </span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green text-balance">
                Ready to get the best rate for your next harvest?
              </h2>
              <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty">
                Sign in with your email in 30 seconds and get daily mandi alerts for your district.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap items-center gap-gutter-md shrink-0">
              <Link href="/auth" className={buttonVariants({ variant: "harvest", size: "pill" })}>
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </SurfaceReveal>
      </section>
    </div>
  );
}
