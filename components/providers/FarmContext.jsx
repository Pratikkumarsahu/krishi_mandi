"use client";

import { createContext, useContext, useRef, useState } from "react";
import cropsCatalog from "@/data/crops.json";

export const CROP_OPTIONS = cropsCatalog.map((item) => ({
  value: item.crop,
  label: `${item.emoji} ${item.crop}`,
  emoji: item.emoji,
}));

export const SOIL_OPTIONS = ["Alluvial", "Black", "Red", "Sandy", "Clay"];
export const SEASON_OPTIONS = ["Rabi", "Kharif", "Zaid"];

export function getCropEmoji(cropName) {
  const target = String(cropName || "").trim().toLowerCase();
  if (!target) return "🌱";

  const exact = CROP_OPTIONS.find((c) => c.value.toLowerCase() === target);
  if (exact) return exact.emoji;

  if (target.includes("paddy") || target.includes("basmati") || target.includes("rice")) return "🍚";
  if (target.includes("soy")) return "🌱";
  if (target.includes("gram") || target.includes("chana")) return "🫘";
  if (target.includes("kapas") || target.includes("narma") || target.includes("cotton")) return "☁️";
  if (target.includes("sarson") || target.includes("rapeseed") || target.includes("mustard")) return "🌼";
  if (target.includes("sweet potato")) return "🍠";

  const partial = CROP_OPTIONS.find((c) => target.includes(c.value.toLowerCase()));
  return partial ? partial.emoji : "🌱";
}

const DEFAULT_FARM = {
  state: "Punjab",
  district: "Ludhiana",
  crop: "Wheat",
  soilType: "Alluvial",
  season: "Rabi",
  landAcres: "8.5",
};

const FarmContext = createContext(null);

export function FarmProvider({ children }) {
  const [farm, setFarm] = useState(DEFAULT_FARM);
  // Tracks whether the farmer has actively saved/selected farm details on Dashboard
  const [hasSavedFarm, setHasSavedFarm] = useState(false);
  // In-memory client caches keep tab switching across /insights and /planner instant (0ms)
  const insightsCacheRef = useRef(new Map());
  const plannerCacheRef = useRef(new Map());

  return (
    <FarmContext.Provider
      value={{
        farm,
        setFarm,
        hasSavedFarm,
        setHasSavedFarm,
        insightsCacheRef,
        plannerCacheRef,
      }}
    >
      {children}
    </FarmContext.Provider>
  );
}

export function useFarm() {
  const ctx = useContext(FarmContext);
  if (!ctx) {
    throw new Error("useFarm must be used inside a FarmProvider");
  }
  return ctx;
}
