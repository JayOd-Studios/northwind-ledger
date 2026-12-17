"use client";
import { cn } from "@/lib/utils";

/* Magic UI BorderBeam, patched for a ledger: one short beam travels the card's
 * border clockwise as four edge segments driven by transform/opacity keyframes.
 * This avoids offset-path, SVG stroke-dash and mask animation, which stall
 * software-rendered browsers, and keeps a single non-decorative accent while
 * exceptions remain. Hidden under prefers-reduced-motion (.ledger-beam-frame
 * in styles.css). Props follow Magic UI's BorderBeam API. */
export const BorderBeam = ({
  className,
  size = 50,
  delay = 0,
  duration = 6,
  colorFrom = "#ffaa40",
  colorTo = "#9c40ff",
  transition,
  style,
  reverse = false,
  initialOffset = 0,
  borderWidth = 1
}) => {
  const seconds = transition?.duration ?? duration;
  const length = Math.max(14, Math.min(34, Math.round(size / 4)));
  const thickness = `${Math.max(1, borderWidth)}px`;
  const beam = `linear-gradient(90deg, transparent 0%, ${colorFrom} 45%, ${colorTo} 100%)`;
  const beamVertical = `linear-gradient(180deg, transparent 0%, ${colorFrom} 45%, ${colorTo} 100%)`;

  return (
    <div
      aria-hidden="true"
      className={cn("ledger-beam-frame", className)}
      style={{
        "--beam-duration": `${Math.max(6, seconds)}s`,
        "--beam-delay": `${-delay - (seconds * initialOffset) / 100}s`,
        "--beam-thickness": thickness,
        "--beam-length-x": `${length}%`,
        "--beam-length-y": `${length}%`,
        animationDirection: reverse ? "reverse" : "normal",
        ...style
      }}
    >
      <span className="ledger-beam-edge ledger-beam-edge--top" style={{ background: beam }} />
      <span className="ledger-beam-edge ledger-beam-edge--right" style={{ background: beamVertical }} />
      <span className="ledger-beam-edge ledger-beam-edge--bottom" style={{ background: beam }} />
      <span className="ledger-beam-edge ledger-beam-edge--left" style={{ background: beamVertical }} />
    </div>
  );
};
