"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Smooth page transition wrapper matching DESIGN.md surface-enter timing (300ms).
 * Automatically disabled when the user prefers reduced motion.
 */
export default function Template({ children }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </motion.div>
  );
}
