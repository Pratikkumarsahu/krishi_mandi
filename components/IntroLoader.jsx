"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const SESSION_KEY = "krishi_intro_seen";
const DESIGN_EASE = [0.2, 0, 0, 1]; // DESIGN.md motion curve
const EXIT_EASE = [0.42, 0, 0.58, 1]; // ease-in-out curve for exit panels

/**
 * Full-screen intro preloader shown once per browser session on the landing page ("/").
 * - Draws a harvest-gold wheat sprout SVG + popping leaf-green leaves.
 * - Reveals the Fraunces "Krishi Mandi" title and DM Sans "Bharat Agri-Market" tagline.
 * - Fills a bottom harvest-gold progress bar (scaleX) and JetBrains Mono percentage counter.
 * - Splits cleanly into two left/right forest-green panels on exit and unmounts.
 */
export function IntroLoader() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  // "checking" blocks first-frame flash before reading sessionStorage on "/"
  const [phase, setPhase] = useState(pathname === "/" ? "checking" : "done");
  const [percent, setPercent] = useState(0);
  const exitStartedRef = useRef(false);
  const skipTimeoutRef = useRef(null);

  // Trigger split-panel exit (or reduced-motion fade) and notify hero animations
  const triggerExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;

    try {
      sessionStorage.setItem(SESSION_KEY, "true");
    } catch {
      // Ignore storage restrictions in private browsing modes
    }

    if (typeof window !== "undefined") {
      window.__krishiIntroExited = true;
      window.dispatchEvent(new Event("krishi-intro-exit"));
    }

    setPercent(100);
    setPhase("exiting");
  }, []);

  // Decide on mount whether to play the intro on "/" or skip immediately
  useEffect(() => {
    if (pathname !== "/") {
      const id = requestAnimationFrame(() => setPhase("done"));
      return () => cancelAnimationFrame(id);
    }

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === "true";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      if (typeof window !== "undefined") {
        window.__krishiIntroExited = true;
        window.dispatchEvent(new Event("krishi-intro-exit"));
      }
      const id = requestAnimationFrame(() => setPhase("done"));
      return () => cancelAnimationFrame(id);
    }

    const reducedMotionMatch =
      prefersReducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (reducedMotionMatch) {
      // Short <0.5s simple fade when reduced motion is preferred
      const startId = requestAnimationFrame(() => setPhase("reduced"));
      const fadeTimer = setTimeout(() => {
        triggerExit();
      }, 150);
      const unmountTimer = setTimeout(() => {
        setPhase("done");
      }, 450);

      return () => {
        cancelAnimationFrame(startId);
        clearTimeout(fadeTimer);
        clearTimeout(unmountTimer);
      };
    }

    // Normal full ~2.6s sequence: ~2.05s intro + ~0.55s split-panel exit
    const startId = requestAnimationFrame(() => {
      setPhase("playing");
    });

    const durationMs = 2000;
    const startTime = performance.now();
    let frameId = 0;

    const tickCounter = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 2);
      setPercent(Math.round(eased * 100));
      if (progress < 1 && !exitStartedRef.current) {
        frameId = requestAnimationFrame(tickCounter);
      }
    };
    frameId = requestAnimationFrame(tickCounter);

    const exitTimer = setTimeout(() => {
      triggerExit();
    }, 2050);

    const unmountTimer = setTimeout(() => {
      setPhase("done");
    }, 2620);

    return () => {
      cancelAnimationFrame(startId);
      cancelAnimationFrame(frameId);
      clearTimeout(exitTimer);
      clearTimeout(unmountTimer);
    };
  }, [pathname, prefersReducedMotion, triggerExit]);

  // Handle Skip button click
  const handleSkip = () => {
    triggerExit();
    if (skipTimeoutRef.current) clearTimeout(skipTimeoutRef.current);
    skipTimeoutRef.current = setTimeout(() => {
      setPhase("done");
    }, 550);
  };

  useEffect(() => {
    return () => {
      if (skipTimeoutRef.current) clearTimeout(skipTimeoutRef.current);
    };
  }, []);

  // Lock body scroll while the overlay is active and restore cleanly afterwards
  useEffect(() => {
    if (pathname !== "/" || phase === "done") return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [pathname, phase]);

  if (pathname !== "/" || phase === "done") {
    return null;
  }

  // Short simple fade variant for prefers-reduced-motion (<0.5s)
  if (phase === "reduced" || (prefersReducedMotion && phase === "exiting")) {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === "exiting" ? 0 : 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="fixed inset-0 z-[100] bg-forest-green grain-overlay flex items-center justify-center"
      >
        <span className="font-headline text-display-md-mobile md:text-display-md text-on-forest-green">
          Krishi Mandi
        </span>
      </motion.div>
    );
  }

  const isExiting = phase === "exiting";

  return (
    <div
      role="status"
      aria-label="Loading Krishi Mandi"
      className="fixed inset-0 z-[100] overflow-hidden select-none pointer-events-auto"
    >
      {/* Left & Right Split Curtain Panels */}
      <motion.div
        aria-hidden="true"
        initial={{ x: "0%" }}
        animate={{ x: isExiting ? "-100%" : "0%" }}
        transition={{ duration: 0.55, ease: EXIT_EASE }}
        className="fixed inset-y-0 left-0 w-1/2 bg-forest-green grain-overlay will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        initial={{ x: "0%" }}
        animate={{ x: isExiting ? "100%" : "0%" }}
        transition={{ duration: 0.55, ease: EXIT_EASE }}
        className="fixed inset-y-0 right-0 w-1/2 bg-forest-green grain-overlay will-change-transform"
      />

      {/* Soft Harvest-Gold Center Glow */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: isExiting ? 0 : 1 }}
        transition={{ duration: 0.25, ease: DESIGN_EASE }}
        className="gold-glow fixed inset-0 pointer-events-none"
      />

      {/* Skip Button in Top-Right Corner */}
      <motion.button
        type="button"
        onClick={handleSkip}
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 0 : 1 }}
        transition={{ duration: 0.25, delay: 0.2, ease: DESIGN_EASE }}
        className="fixed top-gutter-lg right-gutter-lg z-20 px-gutter-md py-1.5 rounded-full glass-panel font-label text-label-sm text-dark-on-surface-variant hover:text-harvest-gold transition-colors duration-state-change"
      >
        Skip
      </motion.button>

      {/* Center Emblem, Title, and Tagline */}
      <AnimatePresence>
        {phase === "playing" && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: DESIGN_EASE }}
            className="relative z-10 h-full w-full flex flex-col items-center justify-center px-gutter-md text-center"
          >
            {/* Harvest-Gold Wheat Sprout Drawing SVG + Popping Leaf-Green Leaves */}
            <div className="w-24 h-24 rounded-2xl glass-panel flex items-center justify-center mb-gutter-lg shadow-xl">
              <svg
                viewBox="0 0 80 80"
                fill="none"
                className="w-16 h-16 overflow-visible"
                aria-hidden="true"
              >
                {/* Main Sprout Stem */}
                <motion.path
                  d="M40 66 C40 50, 39 36, 40 16"
                  stroke="#F2B33D"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.75, ease: DESIGN_EASE }}
                />

                {/* Top Wheat Tip & Awn Curves */}
                <motion.path
                  d="M40 24 C34 19, 32 14, 34 9 M40 24 C46 19, 48 14, 46 9"
                  stroke="#F2B33D"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.35, ease: DESIGN_EASE }}
                />

                {/* Lower Golden Grain Pairs */}
                <motion.path
                  d="M40 36 C32 33, 27 27, 29 21 M40 36 C48 33, 53 27, 51 21"
                  stroke="#F2B33D"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.48, ease: DESIGN_EASE }}
                />

                {/* Small Leaf-Green Leaves Popping In */}
                <motion.path
                  d="M40 53 C31 53, 23 47, 22 39 C29 39, 36 44, 40 53 Z"
                  fill="#3FA34D"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.32, delay: 0.55, ease: DESIGN_EASE }}
                  style={{ transformOrigin: "40px 53px" }}
                />
                <motion.path
                  d="M40 48 C49 48, 57 42, 58 34 C51 34, 44 39, 40 48 Z"
                  fill="#78DC7E"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.32, delay: 0.68, ease: DESIGN_EASE }}
                  style={{ transformOrigin: "40px 48px" }}
                />
              </svg>
            </div>

            {/* Fraunces Title */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.65, ease: DESIGN_EASE }}
              className="font-headline text-display-md-mobile md:text-display-lg text-on-forest-green tracking-tight"
            >
              Krishi Mandi
            </motion.h1>

            {/* DM Sans Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.95, ease: DESIGN_EASE }}
              className="font-body text-body-lg text-harvest-gold mt-1"
            >
              Bharat Agri-Market
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Thin Gold Progress Bar + JetBrains Mono Percentage Counter */}
      <AnimatePresence>
        {phase === "playing" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: DESIGN_EASE }}
            className="fixed inset-x-0 bottom-0 z-20 flex flex-col gap-gutter-sm"
          >
            <div className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin flex items-center justify-between">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                Connecting 1,240+ Indian Mandis
              </span>
              <span className="font-mono text-label-sm text-harvest-gold tabular-nums">
                {percent}%
              </span>
            </div>

            <div className="w-full h-1 bg-forest-surface-glass overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.0, ease: DESIGN_EASE }}
                className="h-full w-full bg-harvest-gold origin-left will-change-transform"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
