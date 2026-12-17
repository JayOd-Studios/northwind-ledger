"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  useInView,
  useMotionValue,
  useReducedMotion
} from "motion/react";

function defaultFormat(latest) {
  return Math.round(latest).toLocaleString("en-US");
}

export function CountUp({
  value,
  format = defaultFormat,
  duration = 0.9,
  className,
  ...props
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "0px" });
  const motionValue = useMotionValue(0);

  useEffect(() => {
    if (reduceMotion) {
      if (ref.current) ref.current.textContent = format(value);
      return;
    }
    if (!inView) return;

    const controls = animate(motionValue, value, {
      duration,
      ease: [0.22, 1, 0.36, 1]
    });
    const unsubscribe = motionValue.on("change", (latest) => {
      if (ref.current) ref.current.textContent = format(latest);
    });

    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [inView, reduceMotion, value, duration, motionValue, format]);

  return (
    <span ref={ref} className={className} {...props}>
      {format(0)}
    </span>
  );
}
