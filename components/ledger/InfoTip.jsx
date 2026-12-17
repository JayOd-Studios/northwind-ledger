"use client";

import * as Tooltip from "@animate-ui/react/primitives/radix-ui/tooltip";

export default function InfoTip({ label, children, side = "top" }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button type="button" className="info-tip-trigger" aria-label={label}>
          <span aria-hidden="true">i</span>
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="ledger-tooltip" side={side} sideOffset={8} collisionPadding={12}>
          {children}
          <Tooltip.Arrow className="ledger-tooltip-arrow" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
