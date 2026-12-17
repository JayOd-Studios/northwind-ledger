import { Button } from "@/components/ui/button";
import { moneyFor, numberWord, shortDate, signedMoney } from "../lib/format.js";

function DiffRows({ payment }) {
  const rows = [
    ["Invoice", payment.expected == null ? "Not provided" : moneyFor(payment.expected)],
    ["Payment", moneyFor(payment.amount)],
    ["Difference", payment.expected == null ? "—" : signedMoney(payment.amount - payment.expected)]
  ];

  return rows.map(([label, value], index) => (
    <div key={label} className={index === 2 ? "diff-total" : undefined}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  ));
}

export default function ReconHero({
  exceptions,
  cleared,
  total,
  percent,
  nextPayment,
  onReviewAll,
  onExportCsv,
  onReviewNext,
  onExportClear
}) {
  const title = exceptions ? (
    <>
      <span id="exceptionWord">{numberWord(exceptions)}</span>{" "}
      {exceptions === 1 ? "payment needs" : "payments need"} a second pair of eyes.
    </>
  ) : (
    "The books are ready to close."
  );

  const lede = exceptions
    ? "Every other payment is matched. Clear the exceptions, then export the ledger for Friday’s close."
    : "Every payment is matched. Export the ledger for Friday’s close.";

  return (
    <section className="recon" aria-labelledby="reconTitle">
      <div className="recon-copy">
        <p className="eyebrow">
          <span className="status-dot" aria-hidden="true"></span> Sample close · Tuesday, 3 November
        </p>
        <h1 id="reconTitle">{title}</h1>
        <p className="recon-lede" id="reconLede">{lede}</p>

        <div className="recon-progress">
          <progress
            className="progress"
            id="reconProgress"
            max="100"
            value={Math.max(0, Math.min(100, percent))}
            aria-labelledby="progressLabel"
          >
            {percent.toFixed(1)}%
          </progress>
          <p className="progress-copy" id="progressLabel">
            <strong id="matchedCount">{cleared.toLocaleString("en-US")}</strong> of{" "}
            <span id="totalCount">{total.toLocaleString("en-US")}</span> payments matched{" "}
            <span className="progress-percent" id="progressPercent">{percent.toFixed(1)}%</span>
          </p>
        </div>

        <div className="actions">
          <Button
            className="btn focus-visible:ring-0"
            type="button"
            id="reviewAll"
            onClick={onReviewAll}
            disabled={exceptions === 0}
          >
            Review exceptions{" "}
            <span className="btn-count" id="reviewBtnCount" hidden={exceptions === 0}>
              {exceptions}
            </span>
          </Button>
          <Button
            className="btn ghost focus-visible:ring-0"
            type="button"
            id="exportCsv"
            variant="ghost"
            onClick={onExportCsv}
          >
            Export CSV
          </Button>
        </div>

        <p className="tiny muted data-note">
          Sample data · as of{" "}
          <time id="asOfTime" dateTime="2026-11-03T09:41">3 Nov 2026, 09:41</time> · decisions stay in this browser.
        </p>
      </div>

      <aside
        className="next-exception"
        id="nextException"
        aria-labelledby="nextTitle"
        hidden={!nextPayment}
      >
        {nextPayment && (
          <>
            <p className="eyebrow">Next exception</p>
            <h2 id="nextTitle">{nextPayment.account}</h2>
            <p className="next-meta" id="nextMeta">
              <span className="mono">{nextPayment.reference}</span>{" "}
              <span aria-hidden="true">·</span> {shortDate(nextPayment.date)}
            </p>
            <dl className="diff" id="nextDiff">
              <DiffRows payment={nextPayment} />
            </dl>
            <p className="next-reason" id="nextReason">{nextPayment.reason}</p>
            <Button
              className="btn focus-visible:ring-0"
              type="button"
              id="reviewNext"
              data-id={nextPayment.id}
              onClick={onReviewNext}
            >
              Review this payment
            </Button>
            <p className="tiny muted">The card follows the queue. Clear it and the next exception appears.</p>
          </>
        )}
      </aside>

      <aside
        className="next-exception is-clear"
        id="queueClear"
        hidden={Boolean(nextPayment)}
        aria-labelledby="clearTitle"
      >
        <p className="eyebrow">Queue clear</p>
        <h2 id="clearTitle">The books are ready to close.</h2>
        <p className="next-meta">Every payment is matched. Export the ledger for Friday’s close.</p>
        <Button
          className="btn focus-visible:ring-0"
          type="button"
          id="exportClear"
          onClick={onExportClear}
        >
          Export the ledger
        </Button>
      </aside>
    </section>
  );
}
