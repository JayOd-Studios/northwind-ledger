"use client";

import Counter from "@/components/Counter";

/* One counter system across the app: React Bits Counter.
 * `intro` is off so the true figure is on screen from first paint (including
 * with JavaScript disabled). Updates roll briefly; reduced motion snaps. */
export default function CounterValue({
  value,
  format,
  decimals,
  prefix,
  suffix,
  duration = 0.4,
  className = ""
}) {
  return (
    <Counter
      value={value}
      format={format}
      decimals={decimals}
      prefix={prefix}
      suffix={suffix}
      duration={duration}
      bounce={0.06}
      stagger={0.012}
      intro={false}
      motionBlur={false}
      fade={0.08}
      gap={0}
      tabular
      fontSize="1em"
      fontWeight="inherit"
      textColor="inherit"
      className={`ledger-counter ${className}`.trim()}
    />
  );
}
