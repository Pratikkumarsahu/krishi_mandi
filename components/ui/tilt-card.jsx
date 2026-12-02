"use client";

import { useState, useSyncExternalStore } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "cn";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribePointer(callback) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(FINE_POINTER_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

function getServerPointerSnapshot() {
  return false;
}

/**
 * 3D perspective tilt wrapper using framer-motion (useMotionValue + useTransform)
 * with a subtle radial glare highlight. Disabled on touch devices and reduced motion.
 */
export function TiltCard({ children, className, maxTilt = 5, glareColor = "rgba(242, 179, 61, 0.16)" }) {
  const prefersReducedMotion = useReducedMotion();
  const isFinePointer = useSyncExternalStore(
    subscribePointer,
    getFinePointerSnapshot,
    getServerPointerSnapshot
  );
  const [hovered, setHovered] = useState(false);

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  // Smooth spring tuned to DESIGN.md card-hover feel
  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glareX = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, ${glareColor} 0%, transparent 65%)`;

  const enabled = isFinePointer && !prefersReducedMotion;

  const handleMouseMove = (event) => {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((event.clientX - rect.left) / rect.width);
    pointerY.set((event.clientY - rect.top) / rect.height);
  };

  const handleMouseEnter = () => {
    if (enabled) setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  if (!enabled) {
    return <div className={cn("relative", className)}>{children}</div>;
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transformPerspective: 900,
        rotateX,
        rotateY,
      }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className={cn("relative will-change-transform rounded-2xl", className)}
    >
      {children}
      <motion.div
        aria-hidden="true"
        style={{ background: glareBackground }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        className="pointer-events-none absolute inset-0 rounded-2xl z-20"
      />
    </motion.div>
  );
}
