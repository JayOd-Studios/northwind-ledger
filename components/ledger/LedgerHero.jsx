"use client";

import { CalendarDays, Clock3, Lock } from "lucide-react";
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar";
import CounterValue from "@/components/ledger/CounterValue";
import { DATA } from "@/app/src/data.js";
import { formatInteger, percentText } from "@/app/src/lib/format.js";
import { headlineFor } from "@/app/src/lib/ledger.js";

export default function LedgerHero({ state }) {
  const { exceptions, matched, total, percent } = state;
  const meta = DATA.meta;
  const allMatched = exceptions === 0;
  const headline = headlineFor(exceptions);
  const lede = allMatched
    ? "Every payment is cleared for this close. Review the totals, then export the ledger for Friday."
    : `${formatInteger(matched)} of ${formatInteger(total)} payments are matched. Clear the remaining ${exceptions} ${
        exceptions === 1 ? "exception" : "exceptions"
      }, review the totals, then export for Friday’s close.`;

  return (
    <section className="hero" aria-labelledby="ledgerTitle">
      <div className="hero-copy">
        <p className="hero-kicker">
          <span className="sample-pill">Sample close</span>
          <span className="mono">{meta.closeLabel}</span>
        </p>
        <h1 id="ledgerTitle" className="hero-title">
          <span aria-live="polite">{headline}</span>
        </h1>
        <p className="hero-lede">{lede}</p>
        <ul className="hero-meta mono" aria-label="Sample data details">
          <li>
            <Clock3 aria-hidden="true" />
            <span>Sample data as of {meta.asOfLabel}</span>
          </li>
          <li>
            <Lock aria-hidden="true" />
            <span>Decisions stay in this browser</span>
          </li>
          <li>
            <CalendarDays aria-hidden="true" />
            <span>Friday close · {meta.closeLabel}</span>
          </li>
        </ul>
      </div>

      <aside className="match-panel" aria-label="Match rate">
        <AnimatedCircularProgressBar
          min={0}
          max={100}
          value={percent}
          decimals={1}
          label={percentText(percent)}
          gaugePrimaryColor={allMatched ? "var(--matched)" : "var(--amber)"}
          gaugeSecondaryColor="var(--ring-track)"
          transitionDuration="0.7s"
          className="ledger-ring"
          ariaLabel={`${formatInteger(matched)} of ${formatInteger(total)} payments matched, ${percentText(percent)}`}
        />
        <div className="match-copy">
          <p className="eyebrow">Match rate</p>
          <p className="match-count">
            <strong className="mono">
              <CounterValue value={matched} duration={0.45} />
            </strong>{" "}
            of <span className="mono">{formatInteger(total)}</span> payments matched
          </p>
          <p className="match-sub">
            {allMatched
              ? "Every payment is cleared. The ledger is ready to export."
              : `${exceptions} ${exceptions === 1 ? "payment still needs" : "payments still need"} a decision before export.`}
          </p>
        </div>
      </aside>
    </section>
  );
}
