"use client";

import { Dialog as RadixDialog } from "radix-ui";
import { ArrowUpRight, Link2, X } from "lucide-react";

import * as Drawer from "@animate-ui/react/primitives/radix-ui/drawer";
import StatusBadge from "@/components/ledger/StatusBadge";
import {
  activityTime,
  longDate,
  moneyFor,
  shortDate,
  signedMoney,
  statusLabel
} from "@/app/src/lib/format.js";

export default function PaymentDrawer({ payment, state, onClose, onOpenPayment }) {
  const open = Boolean(payment);
  const related = payment?.duplicateOf ? state.byId[payment.duplicateOf] : null;
  const pairOpen = state.pairOpen;
  const difference = payment && payment.expected != null ? payment.amount - payment.expected : null;
  const decisionEntries = [];

  if (payment?.decision) {
    decisionEntries.push({
      key: "decision",
      label: payment.decision,
      time: payment.decidedAt || payment.statusChangedAt,
      detail:
        payment.decisionNote ||
        (payment.referenceSelected ? `Reference selected: ${payment.referenceSelected}.` : "Decision recorded for this close.")
    });
  }
  if (payment?.statusChangedAt && payment.statusChangedAt !== payment.decidedAt) {
    decisionEntries.push({
      key: "status",
      label: `Status set to ${statusLabel(payment.status)}`,
      time: payment.statusChangedAt,
      detail: "Changed from the payments table."
    });
  }

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      direction="right"
      shouldScaleBackground={false}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="ledger-drawer-overlay" />
        <Drawer.Content className="ledger-drawer" aria-describedby="payment-drawer-desc">
          {payment ? (
            <>
              <div className="drawer-head">
                <div>
                  <p className="eyebrow">Payment detail</p>
                  <RadixDialog.Title className="drawer-title">{payment.account}</RadixDialog.Title>
                  <RadixDialog.Description id="payment-drawer-desc" className="drawer-desc">
                    Sample payment {payment.reference} dated {longDate(payment.date)}. Fictional company, sample data as
                    of 3 Nov 2026 09:41.
                  </RadixDialog.Description>
                </div>
                <RadixDialog.Close asChild>
                  <button type="button" className="ledger-dialog-x" aria-label="Close payment detail">
                    <X aria-hidden="true" />
                  </button>
                </RadixDialog.Close>
              </div>

              <div className="drawer-scroll">
                <div className="drawer-hero">
                  <div>
                    <p className="drawer-code mono">{payment.reference}</p>
                    <p className="drawer-date mono">{longDate(payment.date)}</p>
                  </div>
                  <div className="drawer-amount-wrap">
                    <p className="drawer-amount mono">{moneyFor(payment.amount)}</p>
                    <StatusBadge status={payment.status} />
                  </div>
                </div>

                {related ? (
                  <div className={`drawer-pair ${pairOpen ? "is-open" : "is-resolved"}`}>
                    <div className="drawer-pair-head">
                      <span className="pair-badge">
                        {pairOpen ? <Link2 aria-hidden="true" /> : null}
                        {pairOpen ? "Duplicate pair open" : "Duplicate pair resolved"}
                      </span>
                      <span className="drawer-pair-amount mono">Same amount · {moneyFor(payment.amount)}</span>
                    </div>
                    <p className="drawer-pair-copy">
                      {pairOpen
                        ? `${payment.reference} and ${related.reference} are linked at the same amount. The pair stays flagged in both table rows until the Pennant Group exception is decided.`
                        : `${payment.reference} and ${related.reference} were linked at the same amount; the pair is resolved in this sample.`}
                    </p>
                    <button type="button" className="text-link drawer-pair-link" onClick={() => onOpenPayment(related.id)}>
                      Open related invoice · {related.reference} · {related.account} · {moneyFor(related.amount)}
                      <ArrowUpRight aria-hidden="true" />
                    </button>
                  </div>
                ) : null}

                <section className="drawer-section" aria-labelledby="drawerInvoiceTitle">
                  <h3 id="drawerInvoiceTitle" className="drawer-section-title">
                    Invoice
                  </h3>
                  <dl className="drawer-dl">
                    <div>
                      <dt>Invoice</dt>
                      <dd className="mono">{payment.reference}</dd>
                    </div>
                    <div>
                      <dt>Date</dt>
                      <dd>{longDate(payment.date)}</dd>
                    </div>
                    <div>
                      <dt>Payment received</dt>
                      <dd className="mono">{moneyFor(payment.amount)}</dd>
                    </div>
                    <div>
                      <dt>Invoice total</dt>
                      <dd className="mono">
                        {payment.expected == null ? "Not provided on remittance" : moneyFor(payment.expected)}
                      </dd>
                    </div>
                    {difference != null ? (
                      <div>
                        <dt>Difference</dt>
                        <dd className={`mono ${difference !== 0 ? "is-delta" : ""}`}>
                          {difference === 0 ? "$0.00" : signedMoney(difference)}
                        </dd>
                      </div>
                    ) : null}
                    <div>
                      <dt>Status</dt>
                      <dd>
                        <StatusBadge status={payment.status} />
                      </dd>
                    </div>
                  </dl>
                  {payment.reason ? (
                    <p className="drawer-reason">
                      <span className="micro-label">Why it was flagged</span>
                      {payment.reason}
                      {payment.note ? <span className="drawer-reason-note">{payment.note}</span> : null}
                    </p>
                  ) : null}
                </section>

                <section className="drawer-section" aria-labelledby="drawerRemittanceTitle">
                  <h3 id="drawerRemittanceTitle" className="drawer-section-title">
                    Remittance advice summary
                  </h3>
                  <p className="drawer-copy">{payment.remittance}</p>
                  {payment.referenceOptions?.length ? (
                    <p className="drawer-copy drawer-copy--muted">
                      Open Bell &amp; Sons references on file:{" "}
                      {payment.referenceOptions.map((option) => option.value).join(", ")}.
                    </p>
                  ) : null}
                </section>

                <section className="drawer-section" aria-labelledby="drawerMatchTitle">
                  <h3 id="drawerMatchTitle" className="drawer-section-title">
                    Match history
                  </h3>
                  <ol className="drawer-history">
                    {(payment.matchHistory || []).map((item) => (
                      <li key={`${item.at}-${item.label}`}>
                        <time className="mono" dateTime={item.at}>
                          {shortDate(item.at.slice(0, 10))} · {activityTime(item.at).split(", ").pop()}
                        </time>
                        <div>
                          <p className="history-label">{item.label}</p>
                          <p className="history-detail">{item.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="drawer-section" aria-labelledby="drawerDecisionTitle">
                  <h3 id="drawerDecisionTitle" className="drawer-section-title">
                    Decision history
                  </h3>
                  {decisionEntries.length ? (
                    <ol className="drawer-history">
                      {decisionEntries.map((entry) => (
                        <li key={entry.key}>
                          <time className="mono" dateTime={entry.time}>
                            {activityTime(entry.time)}
                          </time>
                          <div>
                            <p className="history-label">{entry.label}</p>
                            <p className="history-detail">{entry.detail}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="drawer-copy drawer-copy--muted">
                      {payment.initialStatus === "review"
                        ? "No decision yet. This payment is still in Needs review."
                        : "No manual decisions. Matched automatically on reference and amount."}
                    </p>
                  )}
                  {payment.decisionNote ? (
                    <p className="drawer-copy drawer-copy--muted">Recorded note: {payment.decisionNote}</p>
                  ) : null}
                </section>
              </div>

              <div className="drawer-foot">
                <button type="button" className="ledger-btn ledger-btn--primary" onClick={onClose}>
                  Close
                </button>
              </div>
            </>
          ) : null}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
