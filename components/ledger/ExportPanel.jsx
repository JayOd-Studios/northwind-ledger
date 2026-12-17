"use client";

import { FileDown, TriangleAlert } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Root as SwitchRoot, Thumb as SwitchThumb } from "@animate-ui/react/primitives/radix-ui/switch";

import Stepper, { Step } from "@/components/Stepper";
import { Button } from "@/components/ui/button";
import { DATA } from "@/app/src/data.js";
import {
  formatInteger,
  moneyFor,
  percentText,
  signedMoney
} from "@/app/src/lib/format.js";

const STEPPER_STYLE = {
  "--stepper-frame": "transparent",
  "--stepper-well": "transparent",
  "--stepper-track": "transparent",
  "--stepper-tile": "transparent",
  "--stepper-tile-edge": "transparent",
  "--stepper-tile-highlight": "transparent",
  "--stepper-tile-shadow": "none",
  "--stepper-frame-shadow": "none",
  "--stepper-frame-edge": "transparent",
  "--stepper-frame-highlight": "transparent",
  "--stepper-ink": "var(--ink)",
  "--stepper-muted": "var(--muted)",
  "--stepper-faint": "var(--line-strong)",
  "--stepper-ring": "var(--ink)",
  "--stepper-solid": "var(--ink)",
  "--stepper-solid-ink": "#fffdf9",
  "--stepper-hover": "none",
  "--stepper-hover-fill": "transparent",
  "--stepper-solid-hover": "none",
  "--stepper-press": "none"
};

export default function ExportPanel({
  state,
  closeStep,
  totalsReviewed,
  exported,
  onToggleTotals,
  onExport,
  onNavigate
}) {
  const reduce = useReducedMotion();
  const { exceptions, matched, total, percent, clearedCount, clearedValue, balance } = state;
  const ready = exceptions === 0;
  const range9w = DATA.ranges["9w"];
  const total9w = range9w.points.reduce((sum, point) => sum + point.value, 0);
  const delta9w = range9w.points[range9w.points.length - 1].value - range9w.points[0].value;

  return (
    <section className="panel export-panel" id="export" aria-labelledby="exportTitle">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Export</p>
          <h2 id="exportTitle" className="section-title">
            Friday close checklist
          </h2>
          <p className="panel-sub">
            Clear exceptions, review the totals, then export the ledger CSV. Every step reflects the current state in
            this browser.
          </p>
        </div>
        <p className="table-scope mono">Sample close · Friday 6 November 2026</p>
      </div>

      <div className="export-grid">
        <div className="close-checklist">
          <Stepper
            step={closeStep}
            theme="light"
            frame={false}
            indicator="numbers"
            orientation="horizontal"
            width="100%"
            radius={0}
            showFooter={false}
            disableStepIndicators
            transition={reduce ? "none" : "slide"}
            className="close-stepper"
            style={STEPPER_STYLE}
            completedContent={
              <p className="stepper-complete">
                Close checklist complete. The CSV matches the current ledger state. Export again if anything changes.
              </p>
            }
          >
            <Step title="Clear exceptions" description={ready ? "Clear" : `${exceptions} open`}>
              <div className="stepper-step-copy">
                <p>
                  {exceptions === 0
                    ? "Every exception has a decision."
                    : `${exceptions} ${exceptions === 1 ? "exception remains" : "exceptions remain"} in Needs review. Each decision updates the match rate, table and activity log.`}
                </p>
                {exceptions > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="ledger-btn"
                    onClick={() => onNavigate("exceptions")}
                  >
                    Go to exceptions ({exceptions})
                  </Button>
                ) : null}
              </div>
            </Step>

            <Step title="Review totals" description={totalsReviewed ? "Reviewed" : "Pending"}>
              <div className="stepper-step-copy">
                <p>
                  Check the balance, net movement and runway against the ledger. Balance {moneyFor(balance)} equals the
                  W1–W9 net sum; matched {formatInteger(matched)} + needs review {exceptions} = {formatInteger(total)}.
                </p>
                <label className="switch-label stepper-switch">
                  <SwitchRoot
                    checked={totalsReviewed}
                    onCheckedChange={onToggleTotals}
                    className="ui-switch"
                    aria-label="I have reviewed the totals"
                  >
                    <SwitchThumb className="ui-switch-thumb" />
                  </SwitchRoot>
                  <span>I have reviewed the totals</span>
                </label>
              </div>
            </Step>

            <Step title="Export" description={exported ? "Exported" : "Pending"}>
              <div className="stepper-step-copy">
                <p>
                  {ready
                    ? "Exceptions are clear and totals are reviewed. Export the CSV for Friday’s close."
                    : `${exceptions} ${exceptions === 1 ? "exception remains" : "exceptions remain"}. Export is locked until the queue is clear.`}
                </p>
                <Button
                  type="button"
                  className="ledger-btn ledger-btn--primary"
                  onClick={onExport}
                  disabled={!ready}
                >
                  <FileDown aria-hidden="true" />
                  Export ledger
                </Button>
              </div>
            </Step>

            <Step title="Done" description={exported ? "Complete" : "After export"}>
              <div className="stepper-step-copy">
                <p>Export the ledger to finish the close checklist.</p>
              </div>
            </Step>
          </Stepper>
        </div>

        <div className="export-card">
          <h3 className="export-card-title">Ledger CSV</h3>
          <p className="export-card-sub">
            Exports the 9 sample ledger rows with current status, decisions, decision notes and related duplicate
            invoice — exactly what the payments table shows.
          </p>

          <dl className="export-summary">
            <div>
              <dt>Payments in close</dt>
              <dd className="mono">{formatInteger(total)}</dd>
            </div>
            <div>
              <dt>Matched</dt>
              <dd className="mono">
                {formatInteger(matched)} · {percentText(percent)}
              </dd>
            </div>
            <div>
              <dt>Needs review</dt>
              <dd className="mono">{exceptions}</dd>
            </div>
            <div>
              <dt>Cleared this month</dt>
              <dd className="mono">
                {formatInteger(clearedCount)} · {moneyFor(clearedValue)}
              </dd>
            </div>
            <div>
              <dt>Balance</dt>
              <dd className="mono">{moneyFor(balance)}</dd>
            </div>
            <div>
              <dt>Net movement W1–W9</dt>
              <dd className="mono">
                {moneyFor(total9w)} · {signedMoney(delta9w)}
              </dd>
            </div>
          </dl>

          {exceptions > 0 ? (
            <p className="export-warning" role="status">
              <TriangleAlert aria-hidden="true" />
              {exceptions} {exceptions === 1 ? "exception remains" : "exceptions remain"}. Clear{" "}
              {exceptions === 1 ? "it" : "them"} before exporting.
            </p>
          ) : null}

          <Button
            type="button"
            id="exportLedger"
            className="ledger-btn ledger-btn--primary export-button"
            onClick={onExport}
            disabled={exceptions > 0}
            aria-describedby="exportHelp"
          >
            <FileDown aria-hidden="true" />
            {exceptions > 0 ? `Export ledger (${exceptions} remaining)` : "Export ledger"}
          </Button>
          <p id="exportHelp" className="export-help">
            {exceptions > 0
              ? `${exceptions} ${exceptions === 1 ? "exception" : "exceptions"} remaining — export unlocks when the queue is clear.`
              : exported
                ? "CSV exported for this state. Export again if any status or decision changes."
                : "Ready to export. The CSV matches the current table state."}
          </p>
        </div>
      </div>
    </section>
  );
}
