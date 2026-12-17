"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Button } from "@/components/ui/button";
import { DATA } from "../data.js";
import { moneyWhole } from "../lib/format.js";

const CHART = { w: 660, h: 210, top: 16, bottom: 172, left: 56, right: 644 };
const RANGE_TABS = [
  ["9w", "9W"],
  ["6m", "6M"],
  ["1y", "1Y"]
];

function chartPointsFor(values) {
  const plot = CHART.bottom - CHART.top;
  const step = (CHART.right - CHART.left) / (values.length - 1);
  return values.map((value, index) => [
    CHART.left + index * step,
    CHART.bottom - value * plot
  ]);
}

function smoothPath(points) {
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const mx = (x0 + x1) / 2;
    d += ` C${mx.toFixed(1)} ${y0.toFixed(1)} ${mx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
}

export default function ChartPanel() {
  const [rangeKey, setRangeKey] = useState("9w");
  const [chartIndex, setChartIndex] = useState(DATA.ranges["9w"].values.length - 1);
  const [showCursor, setShowCursor] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const chartRef = useRef(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: chartRef,
    offset: ["start 85%", "center 45%"]
  });
  const lineProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const areaWidth = useTransform(scrollYProgress, [0, 1], [0, CHART.w]);

  const range = DATA.ranges[rangeKey] || DATA.ranges["9w"];
  const points = chartPointsFor(range.values);
  const line = smoothPath(points);
  const area = `${line} L${CHART.right} ${CHART.bottom} L${CHART.left} ${CHART.bottom} Z`;
  const safeIndex = Math.max(0, Math.min(points.length - 1, chartIndex));
  const point = points[safeIndex];
  const readout = `${range.labels[safeIndex]} · ${moneyWhole(range.net[safeIndex])} net`;

  function selectPoint(index, show) {
    const next = Math.max(0, Math.min(points.length - 1, index));
    setChartIndex(next);
    setShowCursor(show);
  }

  function handleRange(key) {
    if (!DATA.ranges[key]) return;
    setRangeKey(key);
    setChartIndex(DATA.ranges[key].values.length - 1);
    setShowCursor(false);
  }

  function chartIndexAt(clientX) {
    const rect = chartRef.current?.getBoundingClientRect();
    if (!rect?.width) return safeIndex;
    const x = ((clientX - rect.left) / rect.width) * CHART.w;
    let best = 0;
    let distance = Infinity;
    points.forEach((candidate, index) => {
      const next = Math.abs(candidate[0] - x);
      if (next < distance) {
        distance = next;
        best = index;
      }
    });
    return best;
  }

  function handleKeyDown(event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = safeIndex;
    if (event.key === "ArrowLeft") next -= 1;
    if (event.key === "ArrowRight") next += 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = points.length - 1;
    selectPoint(next, true);
  }

  const plot = CHART.bottom - CHART.top;

  return (
    <section className="panel chart-panel" aria-labelledby="movementTitle">
      <div className="panel-head">
        <div>
          <h2 id="movementTitle">Net movement</h2>
          <p className="muted tiny">
            <span id="chartTotal">{moneyWhole(range.total)}</span>{" "}
            <span className="delta up" id="chartDelta">+{moneyWhole(range.delta)}</span>{" "}
            <span className="muted">in the period</span>
          </p>
        </div>
        <div className="tabs" role="group" aria-label="Chart period">
          {RANGE_TABS.map(([key, label]) => (
            <Button
              key={key}
              type="button"
              variant="ghost"
              size="sm"
              className="tab h-auto focus-visible:ring-0"
              data-range={key}
              aria-pressed={rangeKey === key}
              onClick={() => handleRange(key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div className="chart-wrap">
        <svg
          className="chart"
          id="chart"
          viewBox="0 0 660 210"
          role="img"
          tabIndex={0}
          aria-labelledby="chartTitle"
          aria-describedby="chartDesc chartReadout"
          ref={chartRef}
          onPointerMove={(event) => selectPoint(chartIndexAt(event.clientX), true)}
          onPointerDown={(event) => selectPoint(chartIndexAt(event.clientX), true)}
          onPointerLeave={() => setShowCursor(false)}
          onFocus={() => selectPoint(safeIndex, true)}
          onBlur={() => setShowCursor(false)}
          onKeyDown={handleKeyDown}
        >
          <title id="chartTitle">{`Net movement, last ${range.label}`}</title>
          <desc id="chartDesc">{range.desc}</desc>
          <defs>
            <clipPath id="chartRevealClip">
              {reduceMotion ? (
                <rect x="0" y="0" width={CHART.w} height={CHART.h} />
              ) : (
                <motion.rect x="0" y="0" width={areaWidth} height={CHART.h} />
              )}
            </clipPath>
          </defs>
          <g className="grid" id="chartGrid" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((tick) => {
              const y = CHART.bottom - (tick / 4) * plot;
              return (
                <line
                  key={tick}
                  x1={CHART.left}
                  y1={y.toFixed(1)}
                  x2={CHART.right}
                  y2={y.toFixed(1)}
                />
              );
            })}
          </g>
          <g className="axis-y" id="chartYAxis" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((tick) => {
              const y = CHART.bottom - (tick / 4) * plot;
              return (
                <text key={tick} x={CHART.left - 10} y={(y + 3).toFixed(1)}>
                  {range.yticks[tick]}
                </text>
              );
            })}
          </g>
          <motion.path
            className="area"
            id="chartArea"
            d={area}
            clipPath="url(#chartRevealClip)"
          />
          {reduceMotion ? (
            <path className="line" id="chartLine" d={line} />
          ) : (
            <motion.path
              className="line"
              id="chartLine"
              d={line}
              pathLength={1}
              style={{ pathLength: lineProgress }}
            />
          )}
          <g id="chartDots">
            {points.map((candidate, index) => {
              const last = index === points.length - 1;
              return (
                <circle
                  key={index}
                  cx={candidate[0].toFixed(1)}
                  cy={candidate[1].toFixed(1)}
                  r={last ? 4.2 : 2.4}
                  className={last ? "last" : undefined}
                />
              );
            })}
          </g>
          <line
            className={`cursor${showCursor ? "" : " is-hidden"}`}
            id="chartCursor"
            x1={point[0].toFixed(1)}
            x2={point[0].toFixed(1)}
            y1={CHART.top}
            y2={CHART.bottom}
          />
          <circle
            className={`cursor-dot${showCursor ? "" : " is-hidden"}`}
            id="chartCursorDot"
            cx={point[0].toFixed(1)}
            cy={point[1].toFixed(1)}
            r="4"
          />
          <g className="axis" id="chartLabels" aria-hidden="true">
            {points.map((candidate, index) => {
              const last = index === points.length - 1;
              if (points.length > 9 && index % 2 === 1 && !last) return null;
              return (
                <text
                  key={index}
                  x={candidate[0].toFixed(1)}
                  y={CHART.h - 8}
                  textAnchor={index === 0 ? "start" : last ? "end" : "middle"}
                >
                  {range.labels[index]}
                </text>
              );
            })}
          </g>
        </svg>
        <p className="chart-readout" id="chartReadout" aria-live="polite">{readout}</p>
      </div>

      <div className="chart-foot">
        <span className="legend"><i className="swatch" aria-hidden="true"></i> Cleared funds</span>
        <span className="muted tiny">All accounts · USD</span>
      </div>

      <details className="chart-table">
        <summary>View the numbers</summary>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Net movement values table"
        >
          <table>
            <caption id="chartTableCaption">{`Net movement, last ${range.label}`}</caption>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col" className="right">Net</th>
              </tr>
            </thead>
            <tbody id="chartTableBody">
              {range.labels.map((label, index) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td className="right mono">{moneyWhole(range.net[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
