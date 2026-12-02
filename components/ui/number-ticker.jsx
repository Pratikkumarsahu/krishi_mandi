"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

/**
 * Animated number counter in JetBrains Mono + tabular-nums.
 * Counts up smoothly when entering the viewport (or when target value changes).
 */
export function NumberTicker({
  value,
  prefix = "",
  suffix = "",
  durationMs = 850,
  className = "",
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();
  const [animatedValue, setAnimatedValue] = useState(value);
  const previousValueRef = useRef(0);

  useEffect(() => {
    if (!isInView || prefersReducedMotion) {
      previousValueRef.current = value;
      return;
    }

    const from = previousValueRef.current;
    const to = Number(value) || 0;
    let frameId = 0;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setAnimatedValue(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        previousValueRef.current = to;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, value, durationMs, prefersReducedMotion]);

  const shown = prefersReducedMotion || !isInView ? value : animatedValue;

  return (
    <span ref={ref} className={`font-mono tabular-nums ${className}`}>
      {prefix}
      {Number(shown).toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}
