"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Brain,
  ChevronDown,
  Loader2,
  Sparkles,
  Sprout,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StaggerGrid, StaggerItem, SurfaceReveal } from "@/components/ui/motion-primitives";
import { CropCard } from "@/components/cards/CropCard";
import { AiSourceBadge, DataSourceBadge } from "@/components/cards/DataSourceBadge";
import { getCropEmoji, useFarm } from "@/components/providers/FarmContext";

function formatSignedPercent(val) {
  const num = Number(val || 0);
  return `${num > 0 ? "+" : ""}${num.toFixed(1)}%`;
}

export default function InsightsPage() {
  const { farm, setFarm, hasSavedFarm, setHasSavedFarm } = useFarm();
  const prefersReducedMotion = useReducedMotion();

  const [needsFarmSetup, setNeedsFarmSetup] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [sellingData, setSellingData] = useState(null);
  const [cropsData, setCropsData] = useState(null);

  const [saved, setSaved] = useState(false);
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [whyOpen, setWhyOpen] = useState(false);

  // Fetch crop recommendations and selling-window forecast for the active farm
  const loadInsights = useCallback(async (targetFarm) => {
    setErrorMessage("");
    setSaved(false);
    setSaveMessage("");

    try {
      const [cropsRes, sellingRes] = await Promise.all([
        fetch("/api/insights/crops", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            state: targetFarm.state,
            district: targetFarm.district,
            soilType: targetFarm.soilType,
            season: targetFarm.season,
            landAcres: Number(targetFarm.landAcres) || 1,
          }),
        }),
        fetch("/api/insights/selling", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            crop: targetFarm.crop,
            state: targetFarm.state,
            district: targetFarm.district,
          }),
        }),
      ]);

      const cropsJson = await cropsRes.json();
      const sellingJson = await sellingRes.json();

      if (!cropsRes.ok || !sellingRes.ok) {
        setErrorMessage(
          cropsJson?.error || sellingJson?.error || "Unable to load AI insights right now."
        );
        return;
      }

      setCropsData(cropsJson);
      setSellingData(sellingJson);
    } catch {
      setErrorMessage("Network error while loading insights. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Resolve farm details from FarmContext or MongoDB saved searches on mount
  useEffect(() => {
    let active = true;

    async function resolveAndFetch() {
      if (hasSavedFarm) {
        await loadInsights(farm);
        return;
      }

      try {
        const res = await fetch("/api/searches", { cache: "no-store" });
        if (!active) return;

        if (res.ok) {
          const data = await res.json();
          const latest = Array.isArray(data?.searches) ? data.searches[0] : null;
          if (latest) {
            const restoredFarm = {
              state: latest.state,
              district: latest.district,
              crop: latest.crop,
              soilType: latest.soilType,
              season: latest.season,
              landAcres: String(latest.landAcres),
            };
            setFarm(restoredFarm);
            setHasSavedFarm(true);
            await loadInsights(restoredFarm);
            return;
          }
        }

        // No saved farm details exist yet
        setNeedsFarmSetup(true);
        setIsLoading(false);
      } catch {
        if (active) {
          setNeedsFarmSetup(true);
          setIsLoading(false);
        }
      }
    }

    resolveAndFetch();
    return () => {
      active = false;
    };
  }, [hasSavedFarm, farm, setFarm, setHasSavedFarm, loadInsights]);

  // Save current insights report with the user's farm search in MongoDB
  const handleSaveReport = async () => {
    if (isSavingReport) return;
    setIsSavingReport(true);
    setSaveMessage("");

    try {
      const res = await fetch("/api/searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: farm.state,
          district: farm.district,
          crop: farm.crop,
          soilType: farm.soilType,
          season: farm.season,
          landAcres: Number(farm.landAcres) || 1,
          insights: {
            savedAt: new Date().toISOString(),
            selling: sellingData
              ? {
                  recommendation: sellingData.recommendation,
                  bestMonths: sellingData.bestMonths,
                  trend: sellingData.trend,
                  day7Price: sellingData.forecast?.day7Price,
                  day30Price: sellingData.forecast?.day30Price,
                  explanation: sellingData.explanation,
                }
              : null,
            recommendedCrops: Array.isArray(cropsData?.crops)
              ? cropsData.crops.map((c) => ({
                  crop: c.crop,
                  suitabilityScore: c.suitabilityScore,
                  profitPerAcre: c.profitPerAcre,
                  totalProfit: c.totalProfit,
                }))
              : [],
          },
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        setSaveMessage(err?.error || "Could not save report.");
        return;
      }

      setSaved(true);
      setSaveMessage("Report saved to your farm history.");
    } catch {
      setSaveMessage("Network error while saving report.");
    } finally {
      setIsSavingReport(false);
    }
  };

  // Friendly empty prompt if the farmer has not configured farm details on Dashboard yet
  if (!isLoading && needsFarmSetup) {
    return (
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex justify-center">
        <Card variant="elevated" className="max-w-lg w-full text-center items-center py-gutter-xl">
          <span className="w-14 h-14 rounded-2xl bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
            <Sprout className="w-7 h-7" aria-hidden="true" />
          </span>
          <h1 className="font-headline text-headline-lg text-forest-green">
            Add your farm details first
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Enter your state, district, crop, soil type, and land area on the Dashboard to unlock
            personalized selling windows and AI crop profit estimates.
          </p>
          <Link href="/dashboard" className={buttonVariants({ variant: "harvest", size: "pill" })}>
            <span>Go to Dashboard</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </Card>
      </section>
    );
  }

  const monthlyList = Array.isArray(sellingData?.monthlyAverages)
    ? sellingData.monthlyAverages
    : [];
  const recommendedCrops = Array.isArray(cropsData?.crops) ? cropsData.crops : [];
  const whyReasons = Array.isArray(sellingData?.whyReasons) ? sellingData.whyReasons : [];

  return (
    <div className="flex flex-col">
      {/* Top Hero Card with Monthly Selling Heatmap */}
      <section className="bg-forest-green text-on-forest-green border-b border-dark-outline-variant/60 grain-overlay relative overflow-hidden">
        <div className="gold-glow absolute -top-20 right-0 w-96 h-96 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center relative z-10">
          <SurfaceReveal className="lg:col-span-6 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel">
                <Sparkles className="w-4 h-4 text-harvest-gold" aria-hidden="true" />
                <span className="font-label text-label-sm text-harvest-gold">
                  {getCropEmoji(farm.crop)} {farm.crop} • {farm.district}, {farm.state}
                </span>
              </div>
              {!isLoading && sellingData && (
                <>
                  <AiSourceBadge aiGenerated={sellingData.aiGenerated} dark />
                  {sellingData.source && <DataSourceBadge source={sellingData.source} dark />}
                </>
              )}
            </div>

            {isLoading ? (
              <div className="flex flex-col gap-gutter-md">
                <div className="h-12 w-3/4 rounded-xl bg-forest-surface-glass animate-pulse" />
                <div className="h-20 w-full rounded-xl bg-forest-surface-glass animate-pulse" />
                <div className="h-11 w-40 rounded-full bg-forest-surface-glass animate-pulse" />
              </div>
            ) : errorMessage ? (
              <div className="glass-panel rounded-xl p-gutter-md flex items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm text-dark-error">
                  <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <p className="font-body text-body-md">{errorMessage}</p>
                </div>
                <Button
                  type="button"
                  variant="harvest"
                  size="sm"
                  onClick={() => {
                    setIsLoading(true);
                    loadInsights(farm);
                  }}
                >
                  Retry
                </Button>
              </div>
            ) : sellingData?.found ? (
              <>
                <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green text-balance">
                  Best time to sell:{" "}
                  <span className="text-harvest-gold">{sellingData.recommendation}</span>
                </h1>

                <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
                  {sellingData.explanation}
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                  <Button
                    type="button"
                    variant="harvest"
                    size="pill"
                    onClick={handleSaveReport}
                    disabled={isSavingReport || saved}
                  >
                    {isSavingReport ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : saved ? (
                      <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {isSavingReport ? "Saving..." : saved ? "Report Saved" : "Save report"}
                    </span>
                  </Button>

                  <span className="font-mono text-label-sm text-dark-on-surface-variant tabular-nums">
                    Trend: {sellingData.trend} • 7d:{" "}
                    {formatSignedPercent(sellingData.forecast?.expectedChange7d)} • 30d:{" "}
                    {formatSignedPercent(sellingData.forecast?.expectedChange30d)}
                  </span>
                </div>

                {saveMessage && (
                  <p className="font-label text-label-sm text-dark-secondary">{saveMessage}</p>
                )}

                <p className="font-label text-label-sm text-dark-on-surface-variant/80">
                  Estimates are based on past prices and are not guaranteed.
                </p>
              </>
            ) : (
              <>
                <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green">
                  Selling Insights
                </h1>
                <p className="font-body text-body-lg text-dark-on-surface-variant">
                  No price history found for {farm.crop} in {farm.district}, {farm.state}. Try
                  another crop or state on the Dashboard.
                </p>
              </>
            )}
          </SurfaceReveal>

          {/* Right: 6-Month Calendar Heatmap */}
          <SurfaceReveal delay={0.08} className="lg:col-span-6">
            <div className="glass-panel rounded-2xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
              <header className="flex items-center justify-between gap-gutter-sm flex-wrap">
                <div>
                  <h2 className="font-headline text-headline-md text-on-forest-green">
                    Seasonal Selling Heatmap
                  </h2>
                  <p className="font-label text-label-sm text-dark-on-surface-variant">
                    Average modal price by month
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm font-label text-label-sm">
                  <span className="inline-flex items-center gap-1 text-dark-on-surface-variant">
                    <span className="w-2.5 h-2.5 rounded-sm bg-forest-surface-glass border border-dark-outline-variant inline-block" />
                    Hold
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

              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="h-16 rounded-xl bg-dark-surface-container-low animate-pulse"
                    />
                  ))}
                </div>
              ) : monthlyList.length === 0 ? (
                <div className="p-gutter-lg rounded-xl bg-dark-surface-container-low text-center">
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    No monthly price data available for this selection.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {monthlyList.map((m) => {
                    const cardStyle = m.isBest
                      ? "bg-harvest-gold text-on-harvest-gold shadow-md"
                      : m.isGood
                        ? "bg-dark-secondary-container border border-leaf-green/50 text-dark-on-secondary-container"
                        : "bg-dark-surface-container-low border border-dark-outline-variant/60 text-on-forest-green";
                    const subStyle = m.isBest
                      ? "text-on-harvest-gold"
                      : m.isGood
                        ? "text-dark-on-secondary-container"
                        : "text-dark-on-surface-variant";
                    const priceStyle = m.isBest
                      ? "text-on-harvest-gold"
                      : m.isGood
                        ? "text-dark-on-secondary-container"
                        : "text-dark-on-surface-variant";

                    const tag = m.isBest
                      ? "Peak Month"
                      : m.isGood
                        ? "Strong Rate"
                        : m.isCurrent
                          ? "Current Month"
                          : `Rank #${m.rank}`;

                    return (
                      <div
                        key={m.key}
                        className={`rounded-xl p-gutter-md flex items-center justify-between gap-gutter-sm ${cardStyle}`}
                      >
                        <div>
                          <p className="font-title text-title-md">
                            {m.monthFull} {m.isCurrent ? "• Now" : ""}
                          </p>
                          <p className={`font-label text-label-sm ${subStyle}`}>{tag}</p>
                        </div>
                        <span className={`font-mono text-mono-md tabular-nums ${priceStyle}`}>
                          ₹{Number(m.avgModalPrice).toLocaleString("en-IN")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </SurfaceReveal>
        </div>
      </section>

      {/* Recommended Crops + Expandable "Why this advice?" */}
      <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
        <SurfaceReveal className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-xl">
            <span className="font-label text-label-sm text-light-secondary uppercase">
              Next Season Planning • {farm.soilType} Soil • {farm.season}
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-forest-green">
              Recommended crops
            </h2>
            {cropsData?.note && (
              <p className="font-body text-body-md text-light-tertiary">{cropsData.note}</p>
            )}
          </div>

          {!isLoading && cropsData && (
            <AiSourceBadge aiGenerated={cropsData.aiGenerated} />
          )}
        </SurfaceReveal>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-light-surface-container animate-pulse border border-light-outline-variant/40"
              />
            ))}
          </div>
        ) : recommendedCrops.length === 0 ? (
          <Card variant="elevated" className="text-center py-gutter-xl">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Unable to load crop recommendations for this farm setup.
            </p>
          </Card>
        ) : (
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {recommendedCrops.map((crop, idx) => (
              <StaggerItem key={crop.crop} className="flex">
                <CropCard
                  index={idx}
                  emoji={crop.emoji}
                  name={crop.crop}
                  durationDays={crop.durationDays}
                  score={crop.suitabilityScore}
                  profitPerAcre={crop.profitPerAcre}
                  totalProfit={crop.totalProfit}
                  landAcres={farm.landAcres}
                  reason={crop.reason}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        <p className="font-label text-label-sm text-light-on-surface-variant">
          Estimates are based on past prices and are not guaranteed.
        </p>

        {/* Expandable "Why this advice?" Section */}
        <SurfaceReveal className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/40 cream-shadow overflow-hidden">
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
                  See the price trend, seasonal rank, and soil fit behind this recommendation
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
                initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-light-outline-variant/40 grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  {whyReasons.length > 0 ? (
                    whyReasons.map((point) => (
                      <div key={point.title} className="p-gutter-md rounded-xl bg-light-surface-container-low">
                        <p className="font-title text-title-md text-forest-green">{point.title}</p>
                        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                          {point.desc}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="font-body text-body-md text-light-on-surface-variant md:col-span-3">
                      Select a crop on the Dashboard to inspect detailed trend and seasonal factors.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </SurfaceReveal>
      </section>
    </div>
  );
}
