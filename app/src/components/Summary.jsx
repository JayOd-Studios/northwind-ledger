"use client";

import { useRef } from "react";
import { CountUp } from "@/components/motion/count-up";
import { ScrubProgress } from "@/components/motion/scrub-progress";
import { formatInteger, formatWholeCurrency } from "../lib/format.js";

export default function Summary({
  balance,
  deltaPercent,
  unmatched,
  cleared,
  runwayDays
}) {
  const sectionRef = useRef(null);

  return (
    <section className="summary" aria-labelledby="summaryTitle" ref={sectionRef}>
      <h2 className="sr" id="summaryTitle">Key figures</h2>
      <div className="summary-lead">
        <p className="label">Balance</p>
        <p className="value" id="balanceValue">
          <CountUp value={balance} format={formatWholeCurrency} />
        </p>
        <p className="delta up" id="balanceDelta">
          +{deltaPercent}% <span className="muted">vs last month</span>
        </p>
      </div>
      <dl className="summary-grid">
        <div className="summary-item">
          <dt>Unmatched</dt>
          <dd id="unmatchedValue">
            <CountUp value={unmatched} format={formatInteger} />
          </dd>
          <dd className="summary-note">Needs review</dd>
        </div>
        <div className="summary-item">
          <dt>Cleared</dt>
          <dd id="clearedValue">
            <CountUp value={cleared} format={formatInteger} />
          </dd>
          <dd className="summary-note">This month</dd>
        </div>
        <div className="summary-item">
          <dt>Runway</dt>
          <dd>{runwayDays} <span className="unit">days</span></dd>
          <dd className="summary-note">On the studio plan</dd>
        </div>
      </dl>
      <ScrubProgress targetRef={sectionRef} />
    </section>
  );
}
