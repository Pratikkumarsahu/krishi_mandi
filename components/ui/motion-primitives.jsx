"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, MotionConfig, useInView, useReducedMotion } from "framer-motion";
import { cn } from "cn";

// DESIGN.md surface-enter timing: 300ms, cubic-bezier(0.2, 0, 0, 1)
const SURFACE_TRANSITION = {
  duration: 0.3,
  ease: [0.2, 0, 0, 1],
};

export function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Scroll-reveal surface wrapper.
 * On the landing page ("/") first session load, holds entrance until IntroLoader begins exiting
 * so hero entrance animations start right as the preloader opens, while children mount immediately.
 */
export function SurfaceReveal({ children, className, delay = 0, y = 14 }) {
  const prefersReducedMotion = useReducedMotion();
  const pathname = usePathname();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const [introReady, setIntroReady] = useState(pathname !== "/");

  useEffect(() => {
    if (pathname !== "/") {
      const id = requestAnimationFrame(() => setIntroReady(true));
      return () => cancelAnimationFrame(id);
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem("krishi_intro_seen") === "true";
    } catch {
      seen = false;
    }

    if (seen || window.__krishiIntroExited || prefersReducedMotion) {
      const id = requestAnimationFrame(() => setIntroReady(true));
      return () => cancelAnimationFrame(id);
    }

    const onExit = () => setIntroReady(true);
    window.addEventListener("krishi-intro-exit", onExit, { once: true });
    return () => window.removeEventListener("krishi-intro-exit", onExit);
  }, [pathname, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={introReady && isInView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ ...SURFACE_TRANSITION, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={cn(className)}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: SURFACE_TRANSITION,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
