"use client";

import { RotateCcw, Undo2 } from "lucide-react";
import { AnimatedList } from "@/components/ui/animated-list";
import { Button } from "@/components/ui/button";
import { activityTime } from "@/app/src/lib/format.js";

const TAGS = {
  seed: "Morning run",
  export: "Export",
  undo: "Undo",
  decision: "Decision",
  status: "Status",
  bulk: "Bulk change"
};

export default function ActivityPanel({ activity, onUndo, onResetRequest }) {
  return (
    <section className="panel activity-panel" id="activity" aria-labelledby="activityTitle">
      <div className="panel-head activity-head">
        <div>
          <p className="eyebrow">Activity</p>
          <h2 id="activityTitle" className="section-title">
            Activity since last close
          </h2>
          <p className="panel-sub">
            Newest first. Every decision appends a time-stamped entry here, with undo where it applies. Entries persist
            in this browser.
          </p>
        </div>
        <Button type="button" variant="outline" className="ledger-btn" onClick={onResetRequest}>
          <RotateCcw aria-hidden="true" />
          Reset sample data
        </Button>
      </div>

      <AnimatedList className="activity-list" aria-live="polite">
        {activity.map((entry) => (
          <div key={entry.id} className={`activity-row activity-row--${entry.kind}`}>
            <time className="activity-time mono" dateTime={entry.at}>
              {activityTime(entry.at)}
            </time>
            <div className="activity-copy">
              <p className="activity-text">{entry.text}</p>
              {entry.detail ? <p className="activity-detail">{entry.detail}</p> : null}
            </div>
            {entry.undo ? (
              <Button
                type="button"
                variant="ghost"
                className="ledger-btn ledger-btn--ghost ledger-btn--sm activity-undo"
                onClick={() => onUndo(entry.id)}
              >
                <Undo2 aria-hidden="true" />
                Undo
              </Button>
            ) : (
              <span className="activity-tag mono">{TAGS[entry.kind] || "Entry"}</span>
            )}
          </div>
        ))}
      </AnimatedList>

      <p className="activity-foot">
        Sample clock: entries use the sample close morning anchored at 09:41 on 3 Nov 2026. Undo also stays available
        in the confirmation toast for ten seconds.
      </p>
    </section>
  );
}
