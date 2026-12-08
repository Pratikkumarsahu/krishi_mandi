"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { cn } from "cn";
import { LANGUAGE_OPTIONS } from "@/lib/i18n";
import { useTranslation } from "@/components/LanguageProvider";

/**
 * Pill-shaped accessible language selector for English (en), Hindi (hi), and Punjabi (pa).
 * Uses harvest-gold highlight on the active choice and switches instantaneously without reloading.
 */
export function LanguageSwitcher({
  surface = "dark",
  variant = "segmented",
  showNativeNames = false,
  className = "",
}) {
  const { lang, setLang, t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRefs = useRef([]);

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === lang) || LANGUAGE_OPTIONS[0];

  // Close dropdown menu when clicking outside or pressing Escape
  useEffect(() => {
    if (variant !== "dropdown" || !menuOpen) return;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [variant, menuOpen]);

  // Arrow-key navigation inside segmented control
  const handleSegmentedKeyDown = (event, index) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + step + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length;
    buttonRefs.current[nextIndex]?.focus();
  };

  if (variant === "dropdown") {
    return (
      <div ref={containerRef} className={cn("relative inline-flex", className)}>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-label={`${t("common.languageLabel")}: ${activeOption.nativeName}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          className={cn(
            "inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 font-label text-xs sm:text-label-sm touch-manipulation cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-harvest-gold/60",
            surface === "dark"
              ? "bg-forest-surface-glass text-harvest-gold border border-dark-outline-variant hover:border-harvest-gold/60"
              : "bg-light-surface-container-lowest text-forest-green border border-light-outline-variant hover:border-forest-green"
          )}
        >
          <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
          <span>{activeOption.shortLabel}</span>
          <ChevronDown
            className={cn(
              "w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-state-change",
              menuOpen && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>

        {menuOpen && (
          <div
            role="listbox"
            aria-label={t("common.languageLabel")}
            className={cn(
              "absolute left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-0 top-full mt-2 w-40 max-w-[calc(100vw-1rem)] rounded-2xl p-1.5 shadow-xl z-50 flex flex-col gap-1 border",
              surface === "dark"
                ? "bg-forest-green border-dark-outline-variant text-on-forest-green"
                : "bg-light-surface-container-lowest border-light-outline-variant text-forest-green"
            )}
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const isActive = opt.code === lang;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    setLang(opt.code);
                    setMenuOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-gutter-sm px-3 py-2.5 rounded-xl font-label text-label-sm touch-manipulation cursor-pointer transition-colors duration-state-change text-left",
                    isActive
                      ? "bg-harvest-gold text-on-harvest-gold"
                      : surface === "dark"
                        ? "text-on-forest-green hover:bg-forest-surface-glass"
                        : "text-forest-green hover:bg-light-surface-container"
                  )}
                >
                  <span>{opt.nativeName}</span>
                  <span className="opacity-80">{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("common.languageLabel")}
      className={cn(
        "inline-flex flex-wrap items-center gap-0.5 p-1 rounded-full border",
        surface === "dark"
          ? "bg-forest-surface-glass/90 border-dark-outline-variant"
          : "bg-light-surface-container-high border-light-outline-variant/60",
        className
      )}
    >
      {LANGUAGE_OPTIONS.map((opt, index) => {
        const isActive = opt.code === lang;
        return (
          <button
            key={opt.code}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            aria-pressed={isActive}
            aria-label={`${opt.nativeName} (${opt.shortLabel})`}
            title={opt.nativeName}
            onClick={() => setLang(opt.code)}
            onKeyDown={(e) => handleSegmentedKeyDown(e, index)}
            className={cn(
              "px-2.5 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-harvest-gold/70",
              showNativeNames && "flex-1 text-center px-3 py-1.5",
              isActive
                ? "bg-harvest-gold text-on-harvest-gold shadow-xs"
                : surface === "dark"
                  ? "text-on-forest-green/85 hover:text-harvest-gold"
                  : "text-light-on-surface-variant hover:text-forest-green"
            )}
          >
            {showNativeNames ? opt.nativeName : opt.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
