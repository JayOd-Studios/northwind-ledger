"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/* Magic UI AnimatedList, adapted for a real activity log: every child stays
 * rendered (newest first) and new rows spring in as decisions happen instead
 * of cycling demo notifications. */
export function AnimatedListItem({ children }) {
  const reduce = useReducedMotion();
  const animations = reduce
    ? {
        initial: false,
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0 }
      }
    : {
        initial: { opacity: 0, y: -10, scale: 0.985 },
        animate: { opacity: 1, y: 0, scale: 1, originY: 0 },
        exit: { opacity: 0, x: 14 },
        transition: { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }
      };

  return (
    <motion.div {...animations} layout={!reduce} className="w-full">
      {children}
    </motion.div>
  );
}

export const AnimatedList = React.memo(({ children, className, ...props }) => {
  const childrenArray = React.Children.toArray(children);

  return (
    <div className={cn("flex w-full flex-col", className)} {...props}>
      <AnimatePresence initial={false}>
        {childrenArray.map((item) => (
          <AnimatedListItem key={item.key}>{item}</AnimatedListItem>
        ))}
      </AnimatePresence>
    </div>
  );
});

AnimatedList.displayName = "AnimatedList";
