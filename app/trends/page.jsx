"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, LocateFixed, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SurfaceReveal } from "@/components/ui/motion-primitives";
import { DataSourceBadge } from "@/components/cards/DataSourceBadge";
import { PriceTrendChart } from "@/components/charts/PriceTrendChart";
import { getCropEmoji, useFarm } from "@/components/providers/FarmContext";

export default function TrendsPage() {
  const { farm } = useFarm();

  const [days, setDays] = useState(30);
  const [historyData, setHistoryData] = useState({ found: true, series: [], stats: null });
  const [forecastPoints, setForecastPoints] = useState([]);
  const [source, setSource] = useState("sample");
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const [markets, setMarkets] = useState([]);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [marketsError, setMarketsError] = useState("");
  const [selectedMarketName, setSelectedMarketName] = useState("");

  // Load historical price series whenever selected farm or timeframe changes
  useEffect(() => {
    let active = true;

    async function fetchHistory() {
      setHistoryError("");
      try {
        const qs = new URLSearchParams({
          crop: farm.crop,
          state: farm.state,
          district: farm.district,
          days: String(days),
        }).toString();

        const res = await fetch(`/api/prices/history?${qs}`, { cache: "no-store" });
        const json = await res.json();
        if (!active) return;

        if (!res.ok) {
          setHistoryError(json?.error || "Unable to load price trends right now.");
          setHistoryData({ found: false, series: [], stats: null });
          return;
        }

        setHistoryData({
          found: Boolean(json?.found),
          series: Array.isArray(json?.series) ? json.series : [],
          stats: json?.stats || null,
        });
        if (json?.source) setSource(json.source);
      } catch {
        if (active) {
          setHistoryError("Network error while loading price trends.");
          setHistoryData({ found: false, series: [], stats: null });
        }
      } finally {
        if (active) setIsLoadingHistory(false);
      }
    }

    fetchHistory();
    return () => {
      active = false;
    };
  }, [farm.crop, farm.state, farm.district, days]);

  // Load real linear-regression forecast line & nearby markets for the selected farm
  useEffect(() => {
    let active = true;

    async function fetchMarketsAndForecast() {
      setMarketsError("");
      try {
        const qs = new URLSearchParams({
          crop: farm.crop,
          state: farm.state,
          district: farm.district,
        }).toString();

        const [marketRes, sellingRes] = await Promise.all([
          fetch(`/api/markets/nearby?${qs}`, { cache: "no-store" }),
          fetch("/api/insights/selling", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              crop: farm.crop,
              state: farm.state,
              district: farm.district,
            }),
          }),
        ]);

        if (!active) return;

        const marketJson = await marketRes.json();
        if (!marketRes.ok) {
          setMarketsError(marketJson?.error || "Unable to load nearby markets right now.");
          setMarkets([]);
        } else {
          const list = Array.isArray(marketJson?.markets) ? marketJson.markets : [];
          setMarkets(list);
          const top = list.find((m) => m.bestPrice) || list[0];
          if (top) setSelectedMarketName(top.market);
        }

        if (sellingRes.ok) {
          const sellingJson = await sellingRes.json();
          const next30 = Array.isArray(sellingJson?.forecast?.next30)
            ? sellingJson.forecast.next30
            : [];
          setForecastPoints(next30);
        }
      } catch {
        if (active) {
          setMarketsError("Network error while loading nearby markets.");
          setMarkets([]);
        }
      } finally {
        if (active) setIsLoadingMarkets(false);
      }
    }

    fetchMarketsAndForecast();
    return () => {
      active = false;
    };
  }, [farm.crop, farm.state, farm.district]);

  const handleDaysChange = (nextDays) => {
    setIsLoadingHistory(true);
    setDays(nextDays);
  };

  const activePinMarket =
    markets.find((m) => m.market === selectedMarketName) || markets[0] || null;
  const topPins = markets.slice(0, 3);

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
              {getCropEmoji(farm.crop)} {farm.crop} Price Trends
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Historical quintal rates in {farm.district}, {farm.state} &amp; nearby APMC yards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm self-start md:self-auto">
            {!isLoadingHistory && historyData.found && (
              <DataSourceBadge source={source} dark />
            )}
            <Link
              href="/dashboard"
              className="px-3 py-1.5 rounded-full glass-panel font-label text-label-sm text-dark-secondary hover:border-harvest-gold/50 transition-colors"
            >
              Change Crop / District
            </Link>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <SurfaceReveal className="lg:col-span-7">
          <PriceTrendChart
            days={days}
            onDaysChange={handleDaysChange}
            series={historyData.series}
            forecastPoints={forecastPoints}
            stats={historyData.stats}
            found={historyData.found}
            isLoading={isLoadingHistory}
            error={historyError}
          />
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

            {isLoadingMarkets ? (
              <div className="flex flex-col gap-gutter-sm">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 rounded-xl bg-light-surface-container animate-pulse"
                  />
                ))}
              </div>
            ) : marketsError ? (
              <div className="flex items-center gap-gutter-sm p-gutter-md rounded-xl bg-light-error-container/50 text-light-on-error-container">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <p className="font-body text-body-md">{marketsError}</p>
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
                  <article
                    key={market.market}
                    className={`p-gutter-md rounded-xl flex items-center justify-between gap-gutter-sm ${
                      market.bestPrice
                        ? "bg-light-primary-container/35 border border-leaf-green/40"
                        : "bg-light-surface-container-low"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <h3 className="font-title text-title-md text-forest-green">
                          {market.market}
                        </h3>
                        {market.bestPrice && (
                          <Badge variant="harvest" className="px-2 py-0.5">
                            Best Price
                          </Badge>
                        )}
                      </div>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {market.district}, {market.state} •{" "}
                        {market.sameDistrict ? "Same district" : "Statewide mandi"}
                      </p>
                    </div>
                    <p className="font-mono text-mono-lg text-forest-green tabular-nums shrink-0">
                      ₹{Number(market.modalPrice).toLocaleString("en-IN")}/qtl
                    </p>
                  </article>
                ))}
              </div>
            )}
          </Card>

          {/* Regional Mandi Map Pin Panel */}
          <div className="rounded-2xl bg-forest-green text-on-forest-green p-gutter-lg border border-dark-outline-variant/60 shadow-xl map-grid-bg relative overflow-hidden min-h-56 flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm relative z-10">
              <Badge variant="glass" className="px-3 py-1">
                {farm.state} Mandi Comparison
              </Badge>
              <LocateFixed className="w-5 h-5 text-harvest-gold" aria-hidden="true" />
            </div>

            {topPins.length > 0 ? (
              <>
                <div className="flex items-center justify-around py-gutter-md relative z-10 gap-gutter-sm">
                  {topPins.map((pin) => {
                    const isSelected = activePinMarket?.market === pin.market;
                    return (
                      <button
                        key={pin.market}
                        type="button"
                        onClick={() => setSelectedMarketName(pin.market)}
                        className="flex flex-col items-center gap-1 transition-transform duration-state-change hover:-translate-y-0.5"
                      >
                        <span
                          className={`px-2.5 py-1 rounded-full font-mono text-label-sm shadow-md tabular-nums ${
                            pin.bestPrice || isSelected
                              ? "bg-harvest-gold text-on-harvest-gold"
                              : "glass-panel text-dark-secondary"
                          }`}
                        >
                          ₹{Number(pin.modalPrice).toLocaleString("en-IN")}/qtl
                        </span>
                        <span className="font-label text-label-sm text-on-forest-green">
                          {pin.district}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="font-label text-label-sm text-dark-on-surface-variant text-center relative z-10">
                  {activePinMarket?.market} • {activePinMarket?.district}, {activePinMarket?.state}
                </p>
              </>
            ) : (
              <p className="font-label text-label-sm text-dark-on-surface-variant text-center relative z-10 my-auto">
                No prices found for this crop in your area
              </p>
            )}
          </div>
        </SurfaceReveal>
      </section>
    </div>
  );
}
