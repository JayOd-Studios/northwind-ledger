"use client";

import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";

const MotionButtonBase = motion.create(Button);

function MotionButton({ whileHover, whileTap, ...props }) {
  const reduceMotion = useReducedMotion();

  return (
    <MotionButtonBase
      whileHover={reduceMotion ? undefined : whileHover}
      whileTap={reduceMotion ? undefined : whileTap}
      {...props}
    />
  );
}

export { MotionButton };
