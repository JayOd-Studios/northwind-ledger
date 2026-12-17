"use client";

import * as Dialog from "@animate-ui/react/primitives/radix-ui/dialog";

/* Ledger dialog built on Animate UI's Dialog primitive (focus trap, Escape to
 * close and Motion enter/exit come from the primitive). */
export default function LedgerDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  tone = "default",
  closeLabel = "Close dialog"
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="ledger-dialog-overlay" />
        <Dialog.Content
          className={`ledger-dialog ledger-dialog--${size} ledger-dialog--${tone}`}
          aria-describedby={description ? undefined : undefined}
        >
          <div className="ledger-dialog-head">
            <div>
              <Dialog.Title className="ledger-dialog-title">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="ledger-dialog-desc">{description}</Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close className="ledger-dialog-x" aria-label={closeLabel}>
              <span aria-hidden="true">×</span>
            </Dialog.Close>
          </div>
          <div className="ledger-dialog-body">{children}</div>
          {footer ? <div className="ledger-dialog-foot">{footer}</div> : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
