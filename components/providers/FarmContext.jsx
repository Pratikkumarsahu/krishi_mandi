"use client";

import { createContext, useContext, useState } from "react";

export const CROP_OPTIONS = [
  { value: "Wheat", label: "🌾 Wheat", emoji: "🌾" },
  { value: "Rice", label: "🍚 Rice", emoji: "🍚" },
  { value: "Cotton", label: "☁️ Cotton", emoji: "☁️" },
  { value: "Mustard", label: "🌼 Mustard", emoji: "🌼" },
];

export const SOIL_OPTIONS = ["Alluvial", "Black", "Red", "Sandy", "Clay"];
export const SEASON_OPTIONS = ["Rabi", "Kharif", "Zaid"];

export function getCropEmoji(cropName) {
  const match = CROP_OPTIONS.find(
    (c) => c.value.toLowerCase() === String(cropName || "").trim().toLowerCase()
  );
  return match ? match.emoji : "🌱";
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

  return (
    <FarmContext.Provider value={{ farm, setFarm, hasSavedFarm, setHasSavedFarm }}>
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
