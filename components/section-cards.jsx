"use client";

import { BorderBeam } from "@/components/ui/border-beam";
import CounterValue from "@/components/ledger/CounterValue";
import InfoTip from "@/components/ledger/InfoTip";
import { DATA } from "@/app/src/data.js";
import {
  USD_FORMAT,
  formatInteger,
  moneyFor,
  percentText,
  shortDate,
  signedMoney
} from "@/app/src/lib/format.js";

export default function SectionCards({ state }) {
  const {
    exceptions,
    matched,
    total,
    percent,
    balance,
    oldest,
    oldestAge,
    clearedCount,
    clearedValue,
    heldValue,
    runwayDays
  } = state;
  const meta = DATA.meta;
  const balanceChange = meta.balanceChange;
  const priorBalance = balance - balanceChange;

  return (
    <section className="summary-section" id="summary" aria-labelledby="summaryTitle">
      <div className="section-head">
        <p className="eyebrow">Key figures</p>
        <h2 id="summaryTitle" className="section-title">
          The close at a glance
        </h2>
      </div>

      <div className="metric-grid">
        <article className="metric-card" aria-labelledby="metricBalance">
          <div className="metric-head">
            <h3 className="metric-label" id="metricBalance">
              Balance
            </h3>
            <InfoTip label="How balance is calculated">
              <span className="tip-title">Balance maths</span>
              <span>
                Prior month {moneyFor(priorBalance)} + net movement {moneyFor(balanceChange)} ={" "}
                {moneyFor(balance)}. Change: {moneyFor(balanceChange)} ÷ {moneyFor(priorBalance)} ={" "}
                {percentText(meta.balanceChangePercent)}. The same {moneyFor(balance)} is the sum of W1–W9 net
                values.
              </span>
            </InfoTip>
          </div>
          <p className="metric-value mono">
            <CounterValue value={balance / 100} format={USD_FORMAT} duration={0.5} />
          </p>
          <p className="metric-sub">
            <span className="metric-change mono">
              {signedMoney(balanceChange)} (+{percentText(meta.balanceChangePercent)})
            </span>{" "}
            vs last month
          </p>
          <p className="metric-foot mono">Closing balance · W1–W9 net sum</p>
        </article>

        <article
          className={`metric-card metric-card--review ${exceptions > 0 ? "has-beam" : "is-clear"}`}
          aria-labelledby="metricReview"
        >
          {exceptions > 0 ? (
            <BorderBeam
              className="ledger-beam"
              size={96}
              duration={12}
              borderWidth={1}
              colorFrom="#e2c184"
              colorTo="#b7791f"
            />
          ) : null}
          <div className="metric-head">
            <h3 className="metric-label" id="metricReview">
              Needs review
            </h3>
            <InfoTip label="How needs review is counted">
              <span className="tip-title">Open exceptions</span>
              <span>
                {exceptions} of {formatInteger(total)} payments currently need a decision. Matched{" "}
                {formatInteger(matched)} + needs review {exceptions} = {formatInteger(total)}.
              </span>
            </InfoTip>
          </div>
          <p className="metric-value mono">
            <CounterValue value={exceptions} /> <span className="metric-unit">payments</span>
          </p>
          <p className="metric-sub">
            {exceptions === 0
              ? "Queue clear. Export is ready."
              : oldest
                ? `Oldest: ${oldestAge} ${oldestAge === 1 ? "day" : "days"} · ${oldest.reference} (${shortDate(oldest.date)})`
                : "No open exceptions."}
          </p>
          <p className="metric-foot mono">
            {formatInteger(matched)} matched · {percentText(percent)} match rate
          </p>
        </article>

        <article className="metric-card" aria-labelledby="metricCleared">
          <div className="metric-head">
            <h3 className="metric-label" id="metricCleared">
              Cleared this month
            </h3>
            <InfoTip label="How cleared this month is calculated">
              <span className="tip-title">Cleared count and value</span>
              <span>
                Count: {formatInteger(total)} payments in the close − {exceptions} needs review ={" "}
                {formatInteger(clearedCount)} cleared. Value: total close value {moneyFor(meta.closeValue)} − payments
                still in review {moneyFor(heldValue)} = {moneyFor(clearedValue)}. Duplicates resolved for the close
                count as cleared.
              </span>
            </InfoTip>
          </div>
          <p className="metric-value mono">
            <CounterValue value={clearedCount} /> <span className="metric-unit">payments</span>
          </p>
          <p className="metric-sub">
            <span className="mono">
              <CounterValue value={clearedValue / 100} format={USD_FORMAT} />
            </span>{" "}
            cleared
          </p>
          <p className="metric-foot mono">
            {exceptions} held · {moneyFor(heldValue)} still in review
          </p>
        </article>

        <article className="metric-card" aria-labelledby="metricRunway">
          <div className="metric-head">
            <h3 className="metric-label" id="metricRunway">
              Runway
            </h3>
            <InfoTip label="What runway is based on">
              <span className="tip-title">Runway basis</span>
              <span>
                Balance {moneyFor(balance)} ÷ average daily operating outflow {moneyFor(meta.dailyOutflow)} ={" "}
                {runwayDays} full days ({runwayDays} × {moneyFor(meta.dailyOutflow)} ={" "}
                {moneyFor(meta.dailyOutflow * runwayDays)}). Sample basis: trailing outflow average from the sample
                ledger.
              </span>
            </InfoTip>
          </div>
          <p className="metric-value mono">
            <CounterValue value={runwayDays} /> <span className="metric-unit">days</span>
          </p>
          <p className="metric-sub">
            Balance ÷ <span className="mono">{moneyFor(meta.dailyOutflow)}</span> daily outflow
          </p>
          <p className="metric-foot mono">Sample basis · trailing average outflow</p>
        </article>
      </div>
    </section>
  );
}
