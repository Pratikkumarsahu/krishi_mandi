"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Box, Globe2, Leaf, Wheat } from "lucide-react";

const ORBIT_PINS = [
  { label: "Sehore ₹2,640", className: "top-6 left-6" },
  { label: "Karnal +4.2%", className: "top-8 right-6" },
  { label: "Lasalgaon +6.8%", className: "bottom-7 left-7" },
];

export function HeroWheatStage() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      id="hero-3d-stage"
      className="w-full min-h-80 md:min-h-96 rounded-2xl glass-panel border border-harvest-gold/35 flex flex-col items-center justify-center p-gutter-xl text-center relative overflow-hidden"
    >
      <div className="gold-glow absolute inset-0 pointer-events-none" />

      {/* Subtle orbital rings */}
      <div
        aria-hidden="true"
        className="absolute w-64 h-64 rounded-full border border-harvest-gold/20 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-84 h-84 rounded-full border border-dark-outline-variant/40 border-dashed pointer-events-none"
      />

      {/* Floating mandi node chips */}
      {ORBIT_PINS.map((pin, idx) => (
        <motion.div
          key={pin.label}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: [0, idx % 2 === 0 ? -5 : 5, 0],
                }
          }
          transition={{
            duration: 4 + idx * 0.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container-low/90 border border-harvest-gold/30 font-mono text-label-sm text-harvest-gold absolute z-10 shadow-md ${pin.className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-leaf-green" />
          <span>{pin.label}</span>
        </motion.div>
      ))}

      {/* Center floating 3D-feel stage emblem */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 flex flex-col items-center gap-gutter-sm"
      >
        <div className="relative flex items-center justify-center">
          <span className="w-20 h-20 rounded-2xl bg-forest-surface-glass border border-harvest-gold/45 flex items-center justify-center text-harvest-gold shadow-xl">
            <Wheat className="w-10 h-10" aria-hidden="true" />
          </span>
          <span className="w-9 h-9 rounded-xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shadow-md -ml-3 -mt-12">
            <Globe2 className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="w-8 h-8 rounded-full bg-leaf-green text-on-leaf-green flex items-center justify-center shadow-md -ml-4 mt-12">
            <Leaf className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>

        <p className="font-title text-title-md text-on-forest-green mt-gutter-xs inline-flex items-center gap-1.5">
          <Box className="w-4 h-4 text-harvest-gold" aria-hidden="true" />
          <span>3D Wheat &amp; Globe Stage</span>
        </p>
        <p className="font-label text-label-sm text-dark-on-surface-variant max-w-xs">
          Interactive 3D floating wheat sheaf &amp; Bharat mandi network
        </p>
      </motion.div>
    </div>
  );
}
