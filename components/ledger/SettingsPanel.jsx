"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DATA } from "@/app/src/data.js";
import { STORAGE_KEY } from "@/app/src/lib/ledger.js";

export default function SettingsPanel({ state, onResetRequest }) {
  return (
    <section className="panel settings-panel" id="settings" aria-labelledby="settingsTitle">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Settings</p>
          <h2 id="settingsTitle" className="section-title">
            Sample data and browser storage
          </h2>
          <p className="panel-sub">
            This is a sample workspace. Nothing is sent to a server; every decision, activity entry and checklist state
            lives in this browser.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-block">
          <h3 className="settings-title">Sample labelling</h3>
          <dl className="settings-list">
            <div>
              <dt>Close</dt>
              <dd>Sample close · {DATA.meta.closeLabel}</dd>
            </div>
            <div>
              <dt>Data timestamp</dt>
              <dd className="mono">Sample data as of {DATA.meta.asOfLabel}</dd>
            </div>
            <div>
              <dt>Company</dt>
              <dd>Fictional company · Northwind Ltd</dd>
            </div>
            <div>
              <dt>Browser storage</dt>
              <dd>
                Decisions stay in this browser <span className="mono settings-key">({STORAGE_KEY})</span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="settings-block">
          <h3 className="settings-title">Appearance</h3>
          <p className="settings-copy">
            Light ledger only. The theme toggle has been removed so status colour contrast is never half-finished:
            green for Matched, amber for Needs review and rust for Duplicate, on paper white with one ink colour.
          </p>
          <p className="settings-copy">
            Motion confirms actions only: counters roll to the true value, the needs-review border beam runs only while
            exceptions remain, and reduced-motion stops every non-essential animation.
          </p>
        </div>

        <div className="settings-block">
          <h3 className="settings-title">Reset sample data</h3>
          <p className="settings-copy">
            Restores the original three exceptions (Ridgeway Studio, Bell &amp; Sons, Pennant Group), removes every
            decision and status change, clears the activity log and resets the close checklist. Current session:{" "}
            <span className="mono">{state.exceptions}</span> open,{" "}
            <span className="mono">{state.decisionCount}</span> decisions recorded.
          </p>
          <Button type="button" variant="outline" className="ledger-btn" onClick={onResetRequest}>
            <RotateCcw aria-hidden="true" />
            Reset sample data
          </Button>
        </div>
      </div>
    </section>
  );
}
