"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LANG,
  formatLocaleDate,
  formatLocaleMonth,
  getIntlLocale,
  normalizeLang,
  tCrop as lookupCrop,
  tSeason as lookupSeason,
  tSoil as lookupSoil,
  tState as lookupState,
  translate,
  translateApiError,
  translateRecommendation,
  translateTrendLabel,
} from "@/lib/i18n";

const STORAGE_KEY = "lang";
const COOKIE_NAME = "lang";

const LanguageContext = createContext(null);

/**
 * Read saved language preference from cookie first, then localStorage.
 */
function readSavedLang() {
  if (typeof document !== "undefined") {
    const cookieMatch = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${COOKIE_NAME}=`));

    if (cookieMatch) {
      const value = decodeURIComponent(cookieMatch.split("=")[1] || "");
      return normalizeLang(value);
    }
  }

  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) return normalizeLang(stored);
    } catch {
      // Ignore storage access errors in private browsing modes
    }
  }

  return DEFAULT_LANG;
}

/**
 * Persist chosen language to cookie, localStorage, and <html lang>.
 */
function applyLangSideEffects(lang) {
  const safe = normalizeLang(lang);

  if (typeof document !== "undefined") {
    document.documentElement.lang = safe;
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(safe)}; path=/; max-age=31536000; SameSite=Lax`;
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, safe);
    } catch {
      // Ignore storage restrictions
    }
  }
}

export function LanguageProvider({ children }) {
  // Start with "en" on SSR and initial hydration so HTML always matches cleanly
  const [lang, setLangState] = useState(DEFAULT_LANG);

  useEffect(() => {
    const saved = readSavedLang();
    applyLangSideEffects(saved);

    if (saved !== DEFAULT_LANG) {
      const frameId = requestAnimationFrame(() => {
        setLangState(saved);
      });
      return () => cancelAnimationFrame(frameId);
    }
  }, []);

  const setLang = useCallback((nextLang) => {
    const safe = normalizeLang(nextLang);
    applyLangSideEffects(safe);
    setLangState(safe);
  }, []);

  const value = useMemo(() => {
    const t = (key, vars) => translate(lang, key, vars);
    const tCrop = (name) => lookupCrop(name, lang);
    const tSeason = (name) => lookupSeason(name, lang);
    const tSoil = (name) => lookupSoil(name, lang);
    const tState = (name) => lookupState(name, lang);
    const formatDate = (dateInput, options) => formatLocaleDate(dateInput, lang, options);
    const formatMonth = (monthInput, monthStyle) =>
      formatLocaleMonth(monthInput, lang, monthStyle);
    const tRecommendation = (rec) => translateRecommendation(rec, lang);
    const tTrend = (trend) => translateTrendLabel(trend, lang);
    const tApiError = (msg, fallbackKey) => translateApiError(msg, lang, fallbackKey);

    return {
      lang,
      setLang,
      intlLocale: getIntlLocale(lang),
      t,
      tCrop,
      tSeason,
      tSoil,
      tState,
      formatDate,
      formatMonth,
      tRecommendation,
      tTrend,
      tApiError,
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/**
 * Access current language, setter, t(key, vars), and taxonomy helpers (tCrop, tSeason, tSoil).
 */
export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useTranslation must be used inside a LanguageProvider");
  }
  return ctx;
}
