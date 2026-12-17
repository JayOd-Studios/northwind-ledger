"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

export function ScrubProgress({ targetRef, className = "summary-scrub" }) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"]
  });
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001
  });

  return (
    <div className={className} aria-hidden="true">
      <motion.span style={{ scaleX: reduceMotion ? 1 : scaleX }} />
    </div>
  );
}
