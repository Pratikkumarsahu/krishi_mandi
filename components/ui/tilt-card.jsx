"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "cn";

/**
 * React Bits / Aceternity UI-inspired subtle 3D perspective tilt wrapper.
 * Respects prefers-reduced-motion and only animates transform.
 */
export function TiltCard({ children, className, maxTilt = 4 }) {
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (event) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * maxTilt * 2).toFixed(2)),
      rotateY: Number((x * maxTilt * 2).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            }
      }
      className={cn("transition-transform duration-card-hover ease-card-hover will-change-transform", className)}
    >
      {children}
    </div>
  );
}
