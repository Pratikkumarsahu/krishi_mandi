"use client";

import { useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SurfaceReveal } from "@/components/ui/motion-primitives";
import { PriceTrendChart } from "@/components/charts/PriceTrendChart";

const NEARBY_MARKETS = [
  {
    name: "Kurukshetra APMC",
    meta: "34 km away • E-auction active",
    price: "₹2,685",
    best: true,
    hours: "Gate open 6:00 AM – 7:00 PM",
  },
  {
    name: "Karnal Grain Mandi",
    meta: "6 km away • Closest yard",
    price: "₹2,640",
    best: false,
    hours: "Gate open 6:30 AM – 6:30 PM",
  },
  {
    name: "Panipat Anaj Mandi",
    meta: "38 km away • Steady arrivals",
    price: "₹2,590",
    best: false,
    hours: "Gate open 7:00 AM – 6:00 PM",
  },
  {
    name: "Kaithal Mandi",
    meta: "52 km away • Open till 6 PM",
    price: "₹2,565",
    best: false,
    hours: "Gate open 6:30 AM – 6:00 PM",
  },
];

const MAP_PINS = [
  { name: "Kurukshetra", price: "₹2,685", best: true },
  { name: "Karnal", price: "₹2,640", best: false },
  { name: "Panipat", price: "₹2,590", best: false },
];

export default function TrendsPage() {
  const [selectedPin, setSelectedPin] = useState("Kurukshetra");
  const activeMarket =
    NEARBY_MARKETS.find((m) => m.name.toLowerCase().includes(selectedPin.toLowerCase())) ||
    NEARBY_MARKETS[0];

  return (
    <div className="flex flex-col">
      {/* Page Header Strip */}
      <section className="bg-forest-green text-on-forest-green border-b border-dark-outline-variant/60 grain-overlay">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-harvest-gold uppercase">
              Mandi Price Analytics
            </span>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green">
              🌾 Wheat (Sharbati) Price Trends
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Historical quintal rates in Karnal &amp; nearby APMC yards with 14-day AI forecast.
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm self-start md:self-auto">
            <Badge variant="glass" className="text-dark-secondary px-3 py-1.5">
              MSP Benchmark: ₹2,275/qtl
            </Badge>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <SurfaceReveal className="lg:col-span-7">
          <PriceTrendChart />
        </SurfaceReveal>

        <SurfaceReveal delay={0.08} className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Nearby Markets List */}
          <Card variant="elevated">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div>
                <span className="font-label text-label-sm text-light-secondary uppercase">
                  Compare Today
                </span>
                <h2 className="font-headline text-headline-md text-forest-green">Nearby markets</h2>
              </div>
              <MapPin className="w-5 h-5 text-forest-green" aria-hidden="true" />
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {NEARBY_MARKETS.map((market) => (
                <article
                  key={market.name}
                  className={`p-gutter-md rounded-xl flex items-center justify-between gap-gutter-sm ${
                    market.best
                      ? "bg-light-primary-container/35 border border-leaf-green/40"
                      : "bg-light-surface-container-low"
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-gutter-xs flex-wrap">
                      <h3 className="font-title text-title-md text-forest-green">{market.name}</h3>
                      {market.best && (
                        <Badge variant="harvest" className="px-2 py-0.5">
                          Best Price
                        </Badge>
                      )}
                    </div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {market.meta}
                    </p>
                  </div>
                  <p className="font-mono text-mono-lg text-forest-green tabular-nums shrink-0">
                    {market.price}
                  </p>
                </article>
              ))}
            </div>
          </Card>

          {/* Map Placeholder Panel */}
          <div className="rounded-2xl bg-forest-green text-on-forest-green p-gutter-lg border border-dark-outline-variant/60 shadow-xl map-grid-bg relative overflow-hidden min-h-56 flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm relative z-10">
              <Badge variant="glass" className="px-3 py-1">
                Mandi Radius Map (50 km)
              </Badge>
              <LocateFixed className="w-5 h-5 text-harvest-gold" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-around py-gutter-md relative z-10">
              {MAP_PINS.map((pin) => {
                const isSelected = selectedPin === pin.name;
                return (
                  <button
                    key={pin.name}
                    type="button"
                    onClick={() => setSelectedPin(pin.name)}
                    className="flex flex-col items-center gap-1 transition-transform duration-state-change hover:-translate-y-0.5"
                  >
                    <span
                      className={`px-2.5 py-1 rounded-full font-mono text-label-sm shadow-md ${
                        pin.best || isSelected
                          ? "bg-harvest-gold text-on-harvest-gold"
                          : "glass-panel text-dark-secondary"
                      }`}
                    >
                      {pin.price}
                    </span>
                    <span className="font-label text-label-sm text-on-forest-green">
                      {pin.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="font-label text-label-sm text-dark-on-surface-variant text-center relative z-10">
              {activeMarket.name} • {activeMarket.hours}
            </p>
          </div>
        </SurfaceReveal>
      </section>
    </div>
  );
}
