"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Leaf, Sprout, Sun, Wheat } from "lucide-react";

export function HarvestIllustration({ variant = "basket", className = "h-56" }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`w-full relative overflow-hidden bg-dark-surface-container-low flex items-center justify-center ${className}`}
    >
      <div className="gold-glow absolute inset-0 pointer-events-none" />
      <div className="grain-overlay absolute inset-0 pointer-events-none" />

      <div className="relative z-10 flex items-center justify-center gap-gutter-md px-gutter-lg">
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          className="w-16 h-16 rounded-2xl bg-forest-surface-glass border border-harvest-gold/40 flex items-center justify-center text-harvest-gold shadow-lg"
        >
          <Wheat className="w-8 h-8" aria-hidden="true" />
        </motion.div>

        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="w-20 h-20 rounded-2xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shadow-xl"
        >
          {variant === "basket" ? (
            <Sprout className="w-10 h-10" aria-hidden="true" />
          ) : (
            <Sun className="w-10 h-10" aria-hidden="true" />
          )}
        </motion.div>

        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-16 h-16 rounded-2xl bg-dark-secondary-container border border-leaf-green/45 flex items-center justify-center text-dark-secondary shadow-lg"
        >
          <Leaf className="w-8 h-8" aria-hidden="true" />
        </motion.div>
      </div>
    </div>
  );
}
