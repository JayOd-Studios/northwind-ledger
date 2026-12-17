"use client";

import { useEffect } from "react";
import { CornerDownLeft, Download, FileText, Inbox, RotateCcw, Search } from "lucide-react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle
} from "@/components/ui/dialog";
import { moneyFor, statusLabel } from "@/app/src/lib/format.js";

const PRIMARY_ACTION_LABELS = {
  "accept-difference": "Accept difference",
  "manual-match": "Match manually",
  "mark-duplicate": "Mark duplicate",
  "mark-matched": "Mark matched"
};

function primaryActionLabel(payment) {
  if (payment.actions?.length) return payment.actions[0].label;
  return PRIMARY_ACTION_LABELS[payment.exceptionKind] || "Mark matched";
}

export default function CommandPalette({
  open,
  onOpenChange,
  state,
  onOpenPayment,
  onClearException,
  onExport,
  onNavigate,
  onResetRequest
}) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const run = (callback) => {
    onOpenChange(false);
    callback();
  };

  const review = state.review;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="ledger-dialog-overlay command-overlay" />
        <DialogContent className="command-dialog" showCloseButton={false}>
          <DialogHeader className="sr-only">
            <DialogTitle>Command palette</DialogTitle>
            <DialogDescription>
              Jump to an invoice, clear an exception, or export the ledger. Press Escape to close.
            </DialogDescription>
          </DialogHeader>
          <Command className="command-root" label="Ledger commands">
            <CommandInput
              autoFocus
              placeholder="Jump to invoice, clear exception, export…"
              aria-label="Search commands: jump to invoice, clear exception, export"
              className="command-input"
            />
            <CommandList className="command-list">
              <CommandEmpty className="command-empty">No matching invoice, exception or command.</CommandEmpty>

              {review.length > 0 ? (
                <CommandGroup heading="Clear exception">
                  {review.map((payment) => {
                    const actionLabel = primaryActionLabel(payment);
                    return (
                      <CommandItem
                        key={`clear-${payment.id}`}
                        value={`clear exception ${payment.account} ${payment.reference} ${actionLabel} ${payment.reason}`}
                        onSelect={() => run(() => onClearException(payment))}
                        className="command-item"
                      >
                        <Inbox aria-hidden="true" />
                        <span className="command-item-main">
                          <span>
                            Clear exception · {payment.account}{" "}
                            <span className="mono command-ref">{payment.reference}</span>
                          </span>
                          <small>
                            {actionLabel} · {payment.reason}
                          </small>
                        </span>
                        <CornerDownLeft aria-hidden="true" className="command-enter" />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ) : null}

              <CommandGroup heading="Jump to invoice">
                {state.payments.map((payment) => (
                  <CommandItem
                    key={`jump-${payment.id}`}
                    value={`jump invoice ${payment.reference} ${payment.account} ${statusLabel(payment.status)} ${moneyFor(payment.amount)}`}
                    onSelect={() => run(() => onOpenPayment(payment.id))}
                    className="command-item"
                  >
                    <FileText aria-hidden="true" />
                    <span className="command-item-main">
                      <span>
                        <span className="mono command-ref">{payment.reference}</span> · {payment.account}
                      </span>
                      <small>
                        {moneyFor(payment.amount)} · {statusLabel(payment.status)}
                      </small>
                    </span>
                    <span className="command-shortcut mono">Open</span>
                  </CommandItem>
                ))}
              </CommandGroup>

              <div className="command-separator" aria-hidden="true" />

              <CommandGroup heading="Close">
                <CommandItem
                  value={`export ledger csv download ${review.length > 0 ? `${review.length} exceptions remain locked` : "ready"}`}
                  onSelect={() => run(() => onExport())}
                  className="command-item"
                >
                  <Download aria-hidden="true" />
                  <span className="command-item-main">
                    <span>Export ledger CSV</span>
                    <small>
                      {review.length > 0
                        ? `${review.length} ${review.length === 1 ? "exception" : "exceptions"} remain — locked until clear`
                        : "Ready for Friday’s close · 9 sample rows"}
                    </small>
                  </span>
                  <span className="command-shortcut mono">{review.length > 0 ? "Locked" : "CSV"}</span>
                </CommandItem>
                <CommandItem
                  value="go to export checklist close"
                  onSelect={() => run(() => onNavigate("export"))}
                  className="command-item"
                >
                  <Search aria-hidden="true" />
                  <span className="command-item-main">
                    <span>Go to Export checklist</span>
                    <small>Clear exceptions, review totals, export, done</small>
                  </span>
                </CommandItem>
                <CommandItem
                  value="go to activity log undo"
                  onSelect={() => run(() => onNavigate("activity"))}
                  className="command-item"
                >
                  <Search aria-hidden="true" />
                  <span className="command-item-main">
                    <span>Go to Activity</span>
                    <small>Newest first · undo where applicable</small>
                  </span>
                </CommandItem>
                <CommandItem
                  value="reset sample data restore exceptions"
                  onSelect={() => run(() => onResetRequest())}
                  className="command-item"
                >
                  <RotateCcw aria-hidden="true" />
                  <span className="command-item-main">
                    <span>Reset sample data</span>
                    <small>Restore three exceptions and clear decisions (asks to confirm)</small>
                  </span>
                </CommandItem>
              </CommandGroup>
            </CommandList>
            <div className="command-footer mono">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> navigate
              </span>
              <span>
                <kbd>↵</kbd> run
              </span>
              <span>
                <kbd>esc</kbd> close
              </span>
            </div>
          </Command>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
