"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronRight,
  History,
  Loader2,
  Sparkles,
  Sprout,
  Store,
  Sun,
} from "lucide-react";
import locations from "@/data/locations.json";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputField } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select";
import { SurfaceReveal } from "@/components/ui/motion-primitives";
import { DataSourceBadge } from "@/components/cards/DataSourceBadge";
import { PriceCard } from "@/components/cards/PriceCard";
import {
  CROP_OPTIONS,
  getCropEmoji,
  SEASON_OPTIONS,
  SOIL_OPTIONS,
  useFarm,
} from "@/components/providers/FarmContext";

const STATE_OPTIONS = Object.keys(locations);

function formatDelta(value) {
  const num = Number(value || 0);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(1)}%`;
}

export default function DashboardPage() {
  const { farm, setFarm, setHasSavedFarm } = useFarm();

  // Form inputs (initialized from shared FarmContext)
  const [formState, setFormState] = useState(farm.state);
  const [formDistrict, setFormDistrict] = useState(farm.district);
  const [formCrop, setFormCrop] = useState(farm.crop);
  const [formSoil, setFormSoil] = useState(farm.soilType);
  const [formSeason, setFormSeason] = useState(farm.season);
  const [formAcres, setFormAcres] = useState(farm.landAcres);

  // Logged-in farmer name (optional greeting enhancement)
  const [farmerName, setFarmerName] = useState("Farmer");

  // Price & market states
  const [currentData, setCurrentData] = useState(null);
  const [markets, setMarkets] = useState([]);
  const [source, setSource] = useState("sample");
  const [isLoadingPrices, setIsLoadingPrices] = useState(true);
  const [priceError, setPriceError] = useState("");

  // Recent searches states
  const [recentSearches, setRecentSearches] = useState([]);
  const [isLoadingSearches, setIsLoadingSearches] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const districtOptions = locations[formState] || [];

  const handleStateChange = (nextState) => {
    setFormState(nextState);
    const nextDistricts = locations[nextState] || [];
    setFormDistrict(nextDistricts[0] || "");
  };

  // Load current prices + nearby markets from our API routes
  const loadPricesAndMarkets = useCallback(async ({ crop, state, district }) => {
    setPriceError("");
    try {
      const qs = new URLSearchParams({ crop, state, district }).toString();
      const [priceRes, marketRes] = await Promise.all([
        fetch(`/api/prices/current?${qs}`, { cache: "no-store" }),
        fetch(`/api/markets/nearby?${qs}`, { cache: "no-store" }),
      ]);

      const priceJson = await priceRes.json();
      const marketJson = await marketRes.json();

      if (!priceRes.ok) {
        setPriceError(priceJson?.error || "Could not load mandi prices right now.");
        setCurrentData(null);
        setMarkets([]);
        return;
      }

      setCurrentData(priceJson);
      setSource(priceJson?.source || marketJson?.source || "sample");
      setMarkets(Array.isArray(marketJson?.markets) ? marketJson.markets.slice(0, 3) : []);
    } catch {
      setPriceError("Network error while fetching mandi prices. Please try again.");
      setCurrentData(null);
      setMarkets([]);
    } finally {
      setIsLoadingPrices(false);
    }
  }, []);

  // Load initial user name, recent searches, and default farm prices
  useEffect(() => {
    let active = true;

    async function initDashboard() {
      try {
        const [meRes, searchesRes, priceRes, marketRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/searches", { cache: "no-store" }),
          fetch(
            `/api/prices/current?${new URLSearchParams({
              crop: farm.crop,
              state: farm.state,
              district: farm.district,
            }).toString()}`,
            { cache: "no-store" }
          ),
          fetch(
            `/api/markets/nearby?${new URLSearchParams({
              crop: farm.crop,
              state: farm.state,
              district: farm.district,
            }).toString()}`,
            { cache: "no-store" }
          ),
        ]);

        if (!active) return;

        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData?.user?.name) {
            setFarmerName(meData.user.name.split(" ")[0]);
          }
        }

        if (searchesRes.ok) {
          const searchData = await searchesRes.json();
          const savedList = Array.isArray(searchData?.searches) ? searchData.searches : [];
          setRecentSearches(savedList);
          if (savedList.length > 0) {
            setHasSavedFarm(true);
          }
        }
        setIsLoadingSearches(false);

        const priceJson = await priceRes.json();
        const marketJson = await marketRes.json();
        if (!priceRes.ok) {
          setPriceError(priceJson?.error || "Could not load mandi prices right now.");
        } else {
          setCurrentData(priceJson);
          setSource(priceJson?.source || marketJson?.source || "sample");
          setMarkets(Array.isArray(marketJson?.markets) ? marketJson.markets.slice(0, 3) : []);
        }
      } catch {
        if (active) {
          setPriceError("Unable to load dashboard data right now. Please try again.");
        }
      } finally {
        if (active) {
          setIsLoadingPrices(false);
          setIsLoadingSearches(false);
        }
      }
    }

    initDashboard();
    return () => {
      active = false;
    };
  }, [farm.crop, farm.state, farm.district, setHasSavedFarm]);

  // Save search to MongoDB and refresh prices on form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextFarm = {
      state: formState,
      district: formDistrict,
      crop: formCrop,
      soilType: formSoil,
      season: formSeason,
      landAcres: formAcres || "1",
    };

    setIsSubmitting(true);
    setIsLoadingPrices(true);
    setFarm(nextFarm);
    setHasSavedFarm(true);

    try {
      const saveRes = await fetch("/api/searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...nextFarm,
          landAcres: Number(nextFarm.landAcres) || 1,
        }),
      });

      if (saveRes.ok) {
        const refreshed = await fetch("/api/searches", { cache: "no-store" });
        if (refreshed.ok) {
          const data = await refreshed.json();
          setRecentSearches(Array.isArray(data?.searches) ? data.searches : []);
        }
      }
    } catch {
      // Keep price lookup running even if saving search fails temporarily
    } finally {
      setIsSubmitting(false);
    }

    await loadPricesAndMarkets(nextFarm);
  };

  // Load prices when clicking a saved recent search
  const handleQuickSelect = async (item) => {
    setFormState(item.state);
    setFormDistrict(item.district);
    setFormCrop(item.crop);
    setFormSoil(item.soilType);
    setFormSeason(item.season);
    setFormAcres(String(item.landAcres));

    const nextFarm = {
      state: item.state,
      district: item.district,
      crop: item.crop,
      soilType: item.soilType,
      season: item.season,
      landAcres: String(item.landAcres),
    };

    setIsLoadingPrices(true);
    setFarm(nextFarm);
    setHasSavedFarm(true);
    await loadPricesAndMarkets(nextFarm);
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
              Namaste, {farmerName}
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Here is today&apos;s mandi rate snapshot for {farm.crop} in {farm.district},{" "}
              {farm.state}.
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
                {farm.district} • Humidity 42% • Dry Harvest Day
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Bento Workspace */}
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
                  value={formState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  options={STATE_OPTIONS}
                />

                <SelectField
                  id="input-district"
                  label="District"
                  value={formDistrict}
                  onChange={(e) => setFormDistrict(e.target.value)}
                  options={districtOptions}
                />
              </div>

              <SelectField
                id="input-crop"
                label="Crop"
                value={formCrop}
                onChange={(e) => setFormCrop(e.target.value)}
                options={CROP_OPTIONS}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <SelectField
                  id="input-soil"
                  label="Soil type"
                  value={formSoil}
                  onChange={(e) => setFormSoil(e.target.value)}
                  options={SOIL_OPTIONS}
                />

                <SelectField
                  id="input-season"
                  label="Season"
                  value={formSeason}
                  onChange={(e) => setFormSeason(e.target.value)}
                  options={SEASON_OPTIONS}
                />
              </div>

              <InputField
                id="input-acres"
                type="number"
                min="0.5"
                step="0.5"
                label="Land area (acres)"
                value={formAcres}
                onChange={(e) => setFormAcres(e.target.value)}
                placeholder="e.g. 8.5"
                inputClassName="font-mono text-mono-md"
              />

              <Button
                type="submit"
                variant="emerald"
                size="tile"
                disabled={isSubmitting || isLoadingPrices}
                className="w-full mt-gutter-xs rounded-full"
              >
                {isSubmitting || isLoadingPrices ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Fetching Rates...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Get Insights</span>
                  </>
                )}
              </Button>
            </form>
          </Card>
        </SurfaceReveal>

        {/* Right Panel: Bento Grid */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Selected crop + Data source badge bar */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-title text-title-md text-forest-green">
                {getCropEmoji(farm.crop)} {farm.crop} • {farm.district}, {farm.state}
              </span>
              {!isLoadingPrices && currentData?.found && (
                <DataSourceBadge source={source} />
              )}
            </div>
            <Link
              href="/trends"
              className="font-label text-label-lg text-light-secondary hover:underline"
            >
              View 30d / 90d / 180d trends →
            </Link>
          </div>

          {/* Row 1: Min / Modal / Max Price Cards */}
          {isLoadingPrices ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-44 rounded-2xl bg-light-surface-container animate-pulse border border-light-outline-variant/40"
                />
              ))}
            </div>
          ) : priceError ? (
            <Card variant="elevated" className="border-light-error/30 bg-light-error-container/40">
              <div className="flex items-center gap-gutter-sm text-light-on-error-container">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="font-body text-body-md">{priceError}</p>
              </div>
            </Card>
          ) : !currentData?.found ? (
            <Card variant="elevated" className="text-center py-gutter-xl items-center">
              <p className="font-headline text-headline-md text-forest-green">
                No prices found for this crop in your area
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Try selecting a major mandi district in Punjab (e.g. Ludhiana, Amritsar, Bathinda,
                Jalandhar) or another crop from the farm details panel.
              </p>
            </Card>
          ) : (
            <SurfaceReveal className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg items-stretch">
              <PriceCard
                label="Min Price / qtl"
                price={currentData.minPrice}
                priceSuffix="/qtl"
                delta={formatDelta(currentData.minChangePercent)}
                positive={(currentData.minChangePercent ?? 0) >= 0}
                note="Entry grade lot"
              />
              <PriceCard
                label="Modal Price / qtl"
                price={currentData.modalPrice}
                priceSuffix="/qtl"
                delta={formatDelta(currentData.changePercent)}
                positive={(currentData.changePercent ?? 0) >= 0}
                note={`Latest: ${currentData.date}`}
                featured
              />
              <PriceCard
                label="Max Price / qtl"
                price={currentData.maxPrice}
                priceSuffix="/qtl"
                delta={formatDelta(currentData.maxChangePercent)}
                positive={(currentData.maxChangePercent ?? 0) >= 0}
                note="Top A-grade lot"
              />
            </SurfaceReveal>
          )}

          {/* Row 2: Today's Top Markets Mini List + Recent Searches */}
          <SurfaceReveal delay={0.08} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
            <Card variant="elevated" className="md:col-span-7 justify-between">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-light-secondary uppercase">
                    Live Bids in {farm.state}
                  </span>
                  <h3 className="font-headline text-headline-md text-forest-green">
                    Today&apos;s top markets
                  </h3>
                </div>
                <Store className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </header>

              {isLoadingPrices ? (
                <div className="flex flex-col gap-gutter-sm">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-16 rounded-xl bg-light-surface-container animate-pulse"
                    />
                  ))}
                </div>
              ) : markets.length === 0 ? (
                <div className="p-gutter-md rounded-xl bg-light-surface-container-low text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No prices found for this crop in your area
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {markets.map((market) => (
                    <div
                      key={market.market}
                      className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-xl bg-light-surface-container-low"
                    >
                      <div>
                        <div className="flex items-center gap-gutter-xs flex-wrap">
                          <p className="font-title text-title-md text-forest-green">
                            {market.market}
                          </p>
                          {market.bestPrice && (
                            <Badge variant="harvest" className="px-2 py-0.5">
                              Best Price
                            </Badge>
                          )}
                        </div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          {market.district}, {market.state}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-mono-md text-forest-green tabular-nums">
                          ₹{Number(market.modalPrice).toLocaleString("en-IN")}/qtl
                        </p>
                        <span className="font-label text-label-sm text-light-secondary">
                          {market.sameDistrict ? "Same district" : "State mandi"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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

              {isLoadingSearches ? (
                <div className="flex flex-col gap-gutter-sm">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-16 rounded-xl bg-light-surface-container animate-pulse"
                    />
                  ))}
                </div>
              ) : recentSearches.length === 0 ? (
                <div className="p-gutter-md rounded-xl bg-light-surface-container-low text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No saved searches yet. Submit your farm details to save your first lookup.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {recentSearches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleQuickSelect(item)}
                      className="w-full flex items-center justify-between gap-gutter-sm p-gutter-md rounded-xl bg-light-surface-container-low hover:bg-light-primary-container/50 transition-colors duration-state-change text-left"
                    >
                      <div>
                        <p className="font-title text-title-md text-forest-green">
                          {getCropEmoji(item.crop)} {item.crop} • {item.district}
                        </p>
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          {item.season} • {item.soilType} • {item.landAcres} acres
                        </p>
                      </div>
                      <ChevronRight
                        className="w-5 h-5 text-forest-green shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              )}
            </Card>
          </SurfaceReveal>
        </div>
      </section>
    </div>
  );
}
