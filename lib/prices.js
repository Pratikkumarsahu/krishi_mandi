import { readFile } from "node:fs/promises";
import path from "node:path";
import { connectDB } from "@/lib/db";
import PriceRecord from "@/models/PriceRecord";

const DATA_GOV_ENDPOINT =
  "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";
const FETCH_TIMEOUT_MS = 8000;
const GOV_CACHE_TTL_MS = 5 * 60 * 1000; // Cache gov API lookups for 5 minutes

let cachedSeedRecords = null;
const govResponseCache = new Map();

/**
 * Convert DD/MM/YYYY from AGMARKNET into an ISO date string (YYYY-MM-DD).
 */
function parseGovDate(rawDate) {
  if (typeof rawDate !== "string") return null;
  const parts = rawDate.trim().split("/");
  if (parts.length !== 3) return null;

  const [dayStr, monthStr, yearStr] = parts;
  const day = Number(dayStr);
  const month = Number(monthStr);
  const year = Number(yearStr);

  if (!day || !month || !year || year < 2000) return null;

  const dateObj = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(dateObj.getTime())) return null;

  return dateObj.toISOString().slice(0, 10);
}

/**
 * Build a case-insensitive matcher for common crop names vs AGMARKNET commodity labels.
 */
function buildCropAliases(crop) {
  const clean = String(crop || "").trim().toLowerCase();
  if (clean === "rice") return ["rice", "paddy"];
  if (clean === "cotton") return ["cotton", "kapas", "narma"];
  if (clean === "mustard") return ["mustard", "rapeseed", "sarson"];
  return [clean];
}

function matchesCrop(recordCrop, requestedCrop) {
  if (!requestedCrop) return true;
  const target = String(recordCrop || "").toLowerCase();
  const aliases = buildCropAliases(requestedCrop);
  return aliases.some((alias) => target.includes(alias));
}

function matchesText(a, b) {
  if (!b) return true;
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

/**
 * Normalize one raw data.gov.in record into our PriceRecord shape.
 * Returns null if required fields or numeric prices are invalid.
 */
function normalizeGovRecord(raw) {
  if (!raw) return null;

  const date = parseGovDate(raw.arrival_date);
  const minPrice = Number(raw.min_price);
  const maxPrice = Number(raw.max_price);
  const modalPrice = Number(raw.modal_price);

  if (
    !date ||
    !raw.commodity ||
    !raw.state ||
    !raw.district ||
    !raw.market ||
    !Number.isFinite(minPrice) ||
    !Number.isFinite(maxPrice) ||
    !Number.isFinite(modalPrice) ||
    modalPrice <= 0
  ) {
    return null;
  }

  return {
    crop: String(raw.commodity).trim(),
    state: String(raw.state).trim(),
    district: String(raw.district).trim(),
    market: String(raw.market).trim(),
    date,
    minPrice,
    maxPrice,
    modalPrice,
  };
}

/**
 * Execute one timed request against data.gov.in with an 8-second timeout.
 */
async function requestGovApi(searchParams, signal) {
  const url = `${DATA_GOV_ENDPOINT}?${searchParams.toString()}`;
  const response = await fetch(url, { signal, cache: "no-store" });
  if (!response.ok) {
    throw new Error(`data.gov.in responded with status ${response.status}`);
  }
  const json = await response.json();
  return Array.isArray(json?.records) ? json.records : [];
}

/**
 * Fetch and normalize daily mandi prices from data.gov.in (8-second timeout).
 * Fetches state-level records for the crop so both current district lookups
 * and statewide nearby-market comparisons have full coverage.
 */
export async function fetchFromGov({ crop, state } = {}) {
  const apiKey = process.env.DATA_GOV_API_KEY;
  if (!apiKey || apiKey === "your-data-gov-in-api-key") {
    return [];
  }

  const cacheKey = `${String(state || "").trim().toLowerCase()}__${String(crop || "").trim().toLowerCase()}`;
  const cached = govResponseCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < GOV_CACHE_TTL_MS) {
    return cached.records;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    // 1. Try API-side state + commodity filters first (fast and small payload)
    const filteredParams = new URLSearchParams({
      "api-key": apiKey,
      format: "json",
      limit: "200",
      offset: "0",
    });
    if (state) filteredParams.set("filters[state.keyword]", state);
    if (crop) filteredParams.set("filters[commodity]", crop);

    let rawRecords = await requestGovApi(filteredParams, controller.signal);

    // 2. If strict commodity filter returned nothing (e.g. Paddy vs Rice), fetch 500 for state and filter in JS
    if (rawRecords.length === 0) {
      const broadParams = new URLSearchParams({
        "api-key": apiKey,
        format: "json",
        limit: "500",
        offset: "0",
      });
      if (state) broadParams.set("filters[state.keyword]", state);
      rawRecords = await requestGovApi(broadParams, controller.signal);
    }

    const normalized = rawRecords.map(normalizeGovRecord).filter(Boolean);

    // Return all matching state + crop records (getPrices applies district preference when needed)
    const matched = normalized.filter(
      (rec) => matchesCrop(rec.crop, crop) && matchesText(rec.state, state)
    );
    govResponseCache.set(cacheKey, { timestamp: Date.now(), records: matched });
    return matched;
  } catch (error) {
    // Never crash when data.gov.in is slow, offline, or times out
    console.warn("fetchFromGov fallback triggered:", error?.message || error);
    govResponseCache.set(cacheKey, { timestamp: Date.now(), records: [] });
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Upsert normalized price records into MongoDB (unique on crop + market + date).
 */
export async function saveToDb(records) {
  if (!Array.isArray(records) || records.length === 0) return 0;

  try {
    await connectDB();

    const ops = records.map((rec) => ({
      updateOne: {
        filter: {
          crop: rec.crop,
          market: rec.market,
          date: new Date(`${String(rec.date).slice(0, 10)}T00:00:00.000Z`),
        },
        update: {
          $set: {
            state: rec.state,
            district: rec.district,
            minPrice: rec.minPrice,
            maxPrice: rec.maxPrice,
            modalPrice: rec.modalPrice,
          },
        },
        upsert: true,
      },
    }));

    const result = await PriceRecord.bulkWrite(ops, { ordered: false });
    return (result.upsertedCount || 0) + (result.modifiedCount || 0);
  } catch (error) {
    console.warn("saveToDb warning:", error?.message || error);
    return 0;
  }
}

/**
 * Load static 180-day fallback records from data/seed-prices.json.
 */
export async function loadSeed() {
  if (cachedSeedRecords) return cachedSeedRecords;

  const seedPath = path.join(process.cwd(), "data", "seed-prices.json");
  const raw = await readFile(seedPath, "utf8");
  const parsed = JSON.parse(raw);
  cachedSeedRecords = Array.isArray(parsed) ? parsed : [];
  return cachedSeedRecords;
}

/**
 * Filter a list of records by crop, state, and optionally prefer exact district.
 */
function filterRecords(records, { crop, state, district, preferDistrict = true }) {
  const byCropAndState = records.filter(
    (rec) => matchesCrop(rec.crop, crop) && matchesText(rec.state, state)
  );

  if (preferDistrict && district) {
    const exactDistrict = byCropAndState.filter((rec) => matchesText(rec.district, district));
    if (exactDistrict.length > 0) {
      return exactDistrict;
    }
  }

  return byCropAndState;
}

/**
 * Query cached records from MongoDB for a given crop, state, and optional district/days.
 */
async function loadFromDb({ crop, state, district, days, preferDistrict = true }) {
  try {
    await connectDB();

    const aliases = buildCropAliases(crop);
    const cropRegex = new RegExp(aliases.join("|"), "i");
    const stateRegex = new RegExp(`^${String(state || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");

    const query = { crop: cropRegex, state: stateRegex };
    const docs = await PriceRecord.find(query).sort({ date: 1 }).lean();

    const formatted = docs.map((doc) => ({
      crop: doc.crop,
      state: doc.state,
      district: doc.district,
      market: doc.market,
      date: new Date(doc.date).toISOString().slice(0, 10),
      minPrice: doc.minPrice,
      maxPrice: doc.maxPrice,
      modalPrice: doc.modalPrice,
    }));

    const scoped = filterRecords(formatted, { crop, state, district, preferDistrict });
    return sliceByDays(scoped, days);
  } catch (error) {
    console.warn("loadFromDb warning:", error?.message || error);
    return [];
  }
}

/**
 * Keep only records within the trailing `days` window relative to the latest available date.
 */
function sliceByDays(records, days) {
  if (!days || records.length === 0) return records;
  const sortedDates = records.map((r) => r.date).sort();
  const latestIso = sortedDates[sortedDates.length - 1];
  const latestMs = new Date(`${latestIso}T00:00:00.000Z`).getTime();
  const cutoffMs = latestMs - (days - 1) * 24 * 60 * 60 * 1000;

  return records.filter((r) => new Date(`${r.date}T00:00:00.000Z`).getTime() >= cutoffMs);
}

/**
 * If multi-day history has fewer than 3 distinct dates (e.g. first live API call),
 * fill older dates from seed records while keeping live/DB records on matching dates.
 */
function mergeSparseHistory(primaryRecords, fallbackRecords, days) {
  const uniqueDates = new Set(primaryRecords.map((r) => r.date));
  if (uniqueDates.size >= 3 || fallbackRecords.length === 0) {
    return sliceByDays(primaryRecords, days);
  }

  const byKey = new Map();
  for (const rec of fallbackRecords) {
    byKey.set(`${rec.market.toLowerCase()}__${rec.date}`, rec);
  }
  for (const rec of primaryRecords) {
    byKey.set(`${rec.market.toLowerCase()}__${rec.date}`, rec);
  }

  const merged = Array.from(byKey.values()).sort((a, b) => a.date.localeCompare(b.date));
  return sliceByDays(merged, days);
}

/**
 * Main entry point:
 * 1. Try data.gov.in live API and save fetched records to MongoDB.
 * 2. Fall back to cached MongoDB records if API fails/empty.
 * 3. Fall back to data/seed-prices.json if MongoDB has no matching records.
 * Returns { data, source: "live" | "cached" | "sample" }.
 */
export async function getPrices({ crop, state, district, days, preferDistrict = true } = {}) {
  // 1. Live government API
  const govRecords = await fetchFromGov({ crop, state, district });
  if (govRecords.length > 0) {
    await saveToDb(govRecords);

    if (days) {
      const dbHistory = await loadFromDb({ crop, state, district, days, preferDistrict });
      const seedRecords = await loadSeed();
      const filteredSeed = filterRecords(seedRecords, { crop, state, district, preferDistrict });
      return {
        data: mergeSparseHistory(dbHistory, filteredSeed, days),
        source: "live",
      };
    }

    const filteredLive = filterRecords(govRecords, { crop, state, district, preferDistrict });
    if (filteredLive.length > 0) {
      return { data: sliceByDays(filteredLive, days), source: "live" };
    }
  }

  // 2. Cached MongoDB records
  const dbRecords = await loadFromDb({ crop, state, district, days, preferDistrict });
  if (dbRecords.length > 0) {
    if (days) {
      const seedRecords = await loadSeed();
      const filteredSeed = filterRecords(seedRecords, { crop, state, district, preferDistrict });
      return {
        data: mergeSparseHistory(dbRecords, filteredSeed, days),
        source: "cached",
      };
    }
    return { data: dbRecords, source: "cached" };
  }

  // 3. Local 180-day seed JSON fallback
  const seedRecords = await loadSeed();
  const filteredSeed = filterRecords(seedRecords, { crop, state, district, preferDistrict });
  return {
    data: sliceByDays(filteredSeed, days),
    source: "sample",
  };
}
