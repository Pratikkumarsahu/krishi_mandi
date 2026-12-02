"use client";

import { useState } from "react";
import {
  ChevronRight,
  History,
  Sparkles,
  Sprout,
  Store,
  Sun,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputField } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select";
import { SurfaceReveal } from "@/components/ui/motion-primitives";
import { TiltCard } from "@/components/ui/tilt-card";

const CROP_RATES = {
  wheat: { min: "₹2,410", modal: "₹2,640", max: "₹2,790", minDelta: "-0.8%", modalDelta: "+4.2%", maxDelta: "+5.6%" },
  rice: { min: "₹3,850", modal: "₹4,180", max: "₹4,460", minDelta: "+1.1%", modalDelta: "+3.4%", maxDelta: "+4.8%" },
  mustard: { min: "₹5,420", modal: "₹5,890", max: "₹6,150", minDelta: "+0.6%", modalDelta: "+2.9%", maxDelta: "+3.7%" },
  cotton: { min: "₹6,980", modal: "₹7,320", max: "₹7,640", minDelta: "-1.4%", modalDelta: "-0.6%", maxDelta: "+1.2%" },
};

const TOP_MARKETS = [
  { name: "Karnal Grain Mandi", info: "6 km away • High buyer turnout", price: "₹2,640", vsMsp: "+₹95 vs MSP", positive: true },
  { name: "Kurukshetra APMC", info: "34 km away • E-auction active", price: "₹2,685", vsMsp: "+₹140 vs MSP", positive: true },
  { name: "Panipat Anaj Mandi", info: "38 km away • Gate open till 6 PM", price: "₹2,590", vsMsp: "Steady", positive: false },
];

const RECENT_SEARCHES = [
  { cropKey: "wheat", state: "Haryana", district: "Karnal", soil: "Alluvial", season: "Rabi", acres: "8.5", title: "🌾 Wheat • Karnal", subtitle: "Rabi • Alluvial • 8.5 acres" },
  { cropKey: "rice", state: "Haryana", district: "Kurukshetra", soil: "Clay", season: "Kharif", acres: "6", title: "🍚 Basmati • Kaithal", subtitle: "Kharif • Clay • 6 acres" },
  { cropKey: "mustard", state: "Haryana", district: "Panipat", soil: "Sandy", season: "Rabi", acres: "4", title: "🌼 Mustard • Hisar", subtitle: "Rabi • Sandy • 4 acres" },
];

export default function DashboardPage() {
  const [stateName, setStateName] = useState("Haryana");
  const [district, setDistrict] = useState("Karnal");
  const [cropKey, setCropKey] = useState("wheat");
  const [soilType, setSoilType] = useState("Alluvial");
  const [season, setSeason] = useState("Rabi");
  const [acres, setAcres] = useState("8.5");
  const [activeCrop, setActiveCrop] = useState("wheat");

  const rates = CROP_RATES[activeCrop] || CROP_RATES.wheat;

  const handleSubmit = (event) => {
    event.preventDefault();
    setActiveCrop(cropKey);
  };

  const handleQuickSelect = (item) => {
    setStateName(item.state);
    setDistrict(item.district);
    setCropKey(item.cropKey);
    setSoilType(item.soil);
    setSeason(item.season);
    setAcres(item.acres);
    setActiveCrop(item.cropKey);
  };

  return (
    <div className="flex flex-col">
      {/* Top Greeting Banner (Dark Forest Green Strip) */}
      <section className="bg-forest-green text-on-forest-green border-b border-dark-outline-variant/60 grain-overlay">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-harvest-gold uppercase">
              Farmer Command Center
            </span>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green">
              Namaste, Gurpreet
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Here is today&apos;s mandi rate snapshot for your farm in {district}, {stateName}.
            </p>
          </div>

          <div className="glass-panel rounded-2xl px-gutter-lg py-gutter-md flex items-center gap-gutter-md self-start md:self-auto shrink-0">
            <span className="w-11 h-11 rounded-xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shrink-0">
              <Sun className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-mono-md text-on-forest-green tabular-nums">
                28°C • Clear Sky
              </p>
              <p className="font-label text-label-sm text-dark-on-surface-variant">
                {district} • Humidity 42% • Dry Harvest Day
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Bento Workspace: Left Farm Details Form (4 cols) + Right Bento Grid (8 cols) */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Panel: Farm Details Form */}
        <SurfaceReveal className="lg:col-span-4">
          <Card variant="elevated">
            <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/40">
              <div>
                <h2 className="font-headline text-headline-md text-forest-green">Farm details</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Update crop &amp; land info for live rates
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                <Sprout className="w-5 h-5" aria-hidden="true" />
              </span>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-gutter-md">
                <SelectField
                  id="input-state"
                  label="State"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  options={["Haryana", "Punjab", "Madhya Pradesh", "Maharashtra"]}
                />

                <SelectField
                  id="input-district"
                  label="District"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  options={["Karnal", "Kurukshetra", "Panipat", "Ludhiana"]}
                />
              </div>

              <SelectField
                id="input-crop"
                label="Crop"
                value={cropKey}
                onChange={(e) => setCropKey(e.target.value)}
                options={[
                  { value: "wheat", label: "🌾 Wheat (HD-2967)" },
                  { value: "rice", label: "🍚 Basmati Rice (1121)" },
                  { value: "mustard", label: "🌼 Mustard (RH-749)" },
                  { value: "cotton", label: "☁️ Cotton (Narma)" },
                ]}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <SelectField
                  id="input-soil"
                  label="Soil type"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  options={["Alluvial", "Black", "Red", "Sandy", "Clay"]}
                />

                <SelectField
                  id="input-season"
                  label="Season"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  options={["Rabi", "Kharif", "Zaid"]}
                />
              </div>

              <InputField
                id="input-acres"
                type="number"
                min="0.5"
                step="0.5"
                label="Land area (acres)"
                value={acres}
                onChange={(e) => setAcres(e.target.value)}
                placeholder="e.g. 8.5"
                inputClassName="font-mono text-mono-md"
              />

              <Button type="submit" variant="emerald" size="tile" className="w-full mt-gutter-xs rounded-full">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Get Insights</span>
              </Button>
            </form>
          </Card>
        </SurfaceReveal>

        {/* Right Panel: Bento Grid */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Row 1: 3 Big Price Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg items-stretch">
            <TiltCard className="flex">
              <Card variant="elevated" className="w-full justify-between">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Min Price / qtl
                  </span>
                  <Badge variant="negative">
                    <TrendingDown className="w-3 h-3" aria-hidden="true" />
                    {rates.minDelta}
                  </Badge>
                </header>
                <div>
                  <p className="font-mono text-display-md-mobile md:text-display-md text-forest-green tabular-nums">
                    {rates.min}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                    Entry grade lot
                  </p>
                </div>
              </Card>
            </TiltCard>

            <TiltCard className="flex">
              <Card variant="featured" className="w-full justify-between">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-harvest-gold uppercase">
                    Modal Price / qtl
                  </span>
                  <Badge variant="darkPositive" className="font-mono tabular-nums">
                    <TrendingUp className="w-3 h-3" aria-hidden="true" />
                    {rates.modalDelta}
                  </Badge>
                </header>
                <div>
                  <p className="font-mono text-display-md-mobile md:text-display-md text-harvest-gold tabular-nums">
                    {rates.modal}
                  </p>
                  <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                    Most common trade
                  </p>
                </div>
              </Card>
            </TiltCard>

            <TiltCard className="flex">
              <Card variant="elevated" className="w-full justify-between">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Max Price / qtl
                  </span>
                  <Badge variant="positive">
                    <TrendingUp className="w-3 h-3" aria-hidden="true" />
                    {rates.maxDelta}
                  </Badge>
                </header>
                <div>
                  <p className="font-mono text-display-md-mobile md:text-display-md text-forest-green tabular-nums">
                    {rates.max}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                    Top A-grade lot
                  </p>
                </div>
              </Card>
            </TiltCard>
          </div>

          {/* Row 2: Today's Top Markets Mini List (7 cols) + Recent Searches (5 cols) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
            <Card variant="elevated" className="md:col-span-7 justify-between">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-light-secondary uppercase">
                    Live Bids Nearby
                  </span>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    Today&apos;s top markets
                  </h3>
                </div>
                <Store className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </header>

              <div className="flex flex-col gap-gutter-sm">
                {TOP_MARKETS.map((market) => (
                  <div
                    key={market.name}
                    className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-xl bg-light-surface-container-low"
                  >
                    <div>
                      <p className="font-title text-title-md text-forest-green">{market.name}</p>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {market.info}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-mono-md text-forest-green tabular-nums">
                        {market.price}
                      </p>
                      <span
                        className={`font-label text-label-sm ${
                          market.positive ? "text-light-secondary" : "text-light-on-surface-variant"
                        }`}
                      >
                        {market.vsMsp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card variant="elevated" className="md:col-span-5 justify-between">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Quick Switch
                  </span>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    Recent searches
                  </h3>
                </div>
                <History className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </header>

              <div className="flex flex-col gap-gutter-sm">
                {RECENT_SEARCHES.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => handleQuickSelect(item)}
                    className="w-full flex items-center justify-between gap-gutter-sm p-gutter-md rounded-xl bg-light-surface-container-low hover:bg-light-primary-container/50 transition-colors duration-state-change text-left"
                  >
                    <div>
                      <p className="font-title text-title-md text-forest-green">{item.title}</p>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {item.subtitle}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-forest-green shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
