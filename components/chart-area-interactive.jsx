"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import * as Tabs from "@animate-ui/react/primitives/radix-ui/tabs";
import { Root as SwitchRoot, Thumb as SwitchThumb } from "@animate-ui/react/primitives/radix-ui/switch";

import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import CounterValue from "@/components/ledger/CounterValue";
import { DATA } from "@/app/src/data.js";
import {
  USD_FORMAT,
  moneyCompact,
  moneyFor,
  signedMoney
} from "@/app/src/lib/format.js";
import { deriveRange } from "@/app/src/lib/ledger.js";

const RANGE_KEYS = ["9w", "quarter", "year"];

const RANGE_TITLES = {
  "9w": "Week by week",
  quarter: "Quarter by month",
  year: "Year by month"
};

function SignedMoney({ cents, className = "" }) {
  const sign = cents < 0 ? "−" : "+";
  return (
    <CounterValue
      value={Math.abs(cents) / 100}
      prefix={sign}
      format={USD_FORMAT}
      duration={0.45}
      className={className}
    />
  );
}

function MovementTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className="chart-tip">
      <p className="chart-tip-title">{point.longLabel || point.label}</p>
      <p className="chart-tip-row">
        <span>Net</span>
        <strong className="mono">{moneyFor(point.value)}</strong>
      </p>
      <p className="chart-tip-row">
        <span>{point.change == null ? "First period" : `vs ${point.previousLabel}`}</span>
        <strong className="mono">
          {point.change == null
            ? "—"
            : `${signedMoney(point.change)} (${point.changePercent >= 0 ? "+" : ""}${point.changePercent.toFixed(1)}%)`}
        </strong>
      </p>
    </div>
  );
}

export default function ChartAreaInteractive() {
  const reduce = useReducedMotion();
  const [rangeKey, setRangeKey] = useState("9w");
  const [showTable, setShowTable] = useState(false);
  const range = useMemo(() => deriveRange(DATA.ranges[rangeKey]), [rangeKey]);
  const [activeIndex, setActiveIndex] = useState(range.points.length - 1);
  const activePoint = range.points[Math.min(activeIndex, range.points.length - 1)] || range.points[0];

  const handleRangeChange = (next) => {
    if (!DATA.ranges[next]) return;
    setRangeKey(next);
    setActiveIndex(DATA.ranges[next].points.length - 1);
  };

  return (
    <section className="panel movement-panel" id="movement" aria-labelledby="movementTitle">
      <div className="panel-head movement-head">
        <div className="movement-heading">
          <p className="eyebrow">Net movement</p>
          <h2 id="movementTitle" className="section-title">
            {RANGE_TITLES[rangeKey]}
          </h2>
          <p className="panel-sub">
            Sample close · {range.periodLabel} ending {DATA.meta.asOfDateLabel}
          </p>
        </div>

        <div className="movement-totals" aria-live="polite">
          <div className="movement-total-block">
            <span className="total-label">Total</span>
            <strong className="movement-total mono">
              <CounterValue value={range.total / 100} format={USD_FORMAT} duration={0.45} />
            </strong>
          </div>
          <div className="movement-total-block">
            <span className="total-label">
              Movement {range.lastLabel} − {range.firstLabel}
            </span>
            <strong className="movement-delta mono">
              <SignedMoney cents={range.delta} />
            </strong>
          </div>
        </div>
      </div>

      <div className="movement-controls">
        <Tabs.Root value={rangeKey} onValueChange={handleRangeChange} className="ledger-tabs">
          <Tabs.List className="tabs-list" aria-label="Net movement range">
            {RANGE_KEYS.map((key) => (
              <Tabs.Trigger key={key} value={key} className="tab-trigger" aria-controls={undefined}>
                {DATA.ranges[key].tab}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>

        <label className="switch-label">
          <SwitchRoot
            checked={showTable}
            onCheckedChange={setShowTable}
            className="ui-switch"
            aria-label="Show net movement numbers table"
          >
            <SwitchThumb className="ui-switch-thumb" />
          </SwitchRoot>
          <span>Show numbers table</span>
        </label>
      </div>

      <motion.div
        key={rangeKey}
        className="movement-chart-wrap"
        initial={reduce ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <ChartContainer config={{ net: { label: "Net", color: "var(--ink)" } }} className="movement-chart">
          <AreaChart
            data={range.points}
            margin={{ top: 10, right: 6, left: 0, bottom: 0 }}
            onMouseMove={(state) => {
              const next = Number(state?.activeTooltipIndex);
              if (Number.isInteger(next) && next >= 0 && next < range.points.length) {
                setActiveIndex(next);
              }
            }}
            onMouseLeave={() => setActiveIndex(range.points.length - 1)}
          >
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="2 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: "var(--line-strong)" }}
              tickMargin={10}
              interval="preserveStartEnd"
              minTickGap={8}
            />
            <YAxis
              tickFormatter={(value) => moneyCompact(value)}
              tickLine={false}
              axisLine={false}
              width={54}
              tickCount={4}
              domain={[0, "auto"]}
            />
            <ChartTooltip
              content={<MovementTooltip />}
              cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              name="Net"
              stroke="var(--ink)"
              strokeWidth={1.75}
              fill="var(--ink)"
              fillOpacity={0.07}
              dot={false}
              activeDot={{ r: 4, fill: "var(--ink)", stroke: "var(--panel)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </motion.div>

      <div className="chart-scrub" role="group" aria-label={`Inspect each period in the ${range.tab} view`}>
        {range.points.map((point, index) => (
          <button
            key={point.label}
            type="button"
            className={`scrub-point mono ${index === activeIndex ? "is-active" : ""}`}
            aria-pressed={index === activeIndex}
            onClick={() => setActiveIndex(index)}
          >
            {point.label}
          </button>
        ))}
      </div>

      <div className="chart-readout" aria-live="polite">
        <span className="readout-period">{activePoint.longLabel || activePoint.label}</span>
        <span className="mono readout-value">{moneyFor(activePoint.value)}</span>
        <span className="mono readout-change">
          {activePoint.change == null
            ? "First period in range"
            : `${signedMoney(activePoint.change)} (${activePoint.changePercent >= 0 ? "+" : ""}${activePoint.changePercent.toFixed(1)}%) vs ${activePoint.previousLabel}`}
        </span>
      </div>

      <p className="chart-math mono">
        Sum of {range.sumLabel} = {moneyFor(range.total)}. Movement {range.lastLabel} − {range.firstLabel} ={" "}
        {signedMoney(range.delta)}. Sum of period-on-period changes = {signedMoney(range.changeSum)}.
      </p>

      {showTable ? (
        <div className="numbers-table-wrap">
          <table className="numbers-table">
            <caption>Net movement figures for the {range.tab.toLowerCase()} view (sample data, amounts in USD)</caption>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col" className="num">
                  Net
                </th>
                <th scope="col" className="num">
                  Change vs previous
                </th>
              </tr>
            </thead>
            <tbody>
              {range.points.map((point) => (
                <tr key={point.label}>
                  <th scope="row">{point.longLabel || point.label}</th>
                  <td className="mono num">{moneyFor(point.value)}</td>
                  <td className="mono num">
                    {point.change == null
                      ? "—"
                      : `${signedMoney(point.change)} (${point.changePercent >= 0 ? "+" : ""}${point.changePercent.toFixed(1)}%)`}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">
                  Total · {range.firstLabel}–{range.lastLabel}
                </th>
                <td className="mono num">{moneyFor(range.total)}</td>
                <td className="mono num">{signedMoney(range.delta)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : null}
    </section>
  );
}
