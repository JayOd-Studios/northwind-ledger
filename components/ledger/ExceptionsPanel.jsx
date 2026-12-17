"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, FileDown, Link2 } from "lucide-react";
import { Root as ProgressRoot, Indicator as ProgressIndicator } from "@animate-ui/react/primitives/radix-ui/progress";

import { Button } from "@/components/ui/button";
import SwipeRow from "@/components/SwipeRow";
import SpringCheck from "@/components/SpringCheck";
import StatusBadge from "@/components/ledger/StatusBadge";
import { useIsMobile } from "@/hooks/use-mobile";
import { DATA } from "@/app/src/data.js";
import { moneyFor, shortDate, signedMoney } from "@/app/src/lib/format.js";
import { exceptionCheckRows } from "@/app/src/lib/ledger.js";

const INITIAL_EXCEPTIONS = DATA.payments.filter((payment) => payment.initialStatus === "review").length;

const FALLBACK_ACTIONS = [
  { id: "mark-matched", label: "Mark matched", primary: true },
  { id: "mark-duplicate", label: "Mark duplicate" },
  { id: "escalate", label: "Escalate" }
];

const SWIPE_LABELS = {
  "accept-difference": "Accept $12",
  "request-invoice": "Request invoice",
  escalate: "Escalate",
  "manual-match": "Match",
  "request-reference": "Request ref",
  "mark-duplicate": "Duplicate",
  "keep-both": "Keep both",
  "mark-matched": "Mark matched"
};

const SWIPE_COLORS = {
  "mark-duplicate": "#8c3a2e",
  "mark-duplicate-generic": "#8c3a2e"
};

function actionIsDuplicate(actionId) {
  return actionId === "mark-duplicate" || actionId === "mark-duplicate-generic";
}

function checkValue(row) {
  if (typeof row.value === "number") {
    return row.signed ? signedMoney(row.value) : moneyFor(row.value);
  }
  return row.value;
}

function ExceptionCard({ payment, state, onAction, onOpenPayment }) {
  const actions = payment.actions?.length ? payment.actions : FALLBACK_ACTIONS;
  const related = payment.duplicateOf ? state.byId[payment.duplicateOf] : null;
  const showPair = Boolean(related && state.pairOpen && payment.exceptionKind === "duplicate");
  const rows = exceptionCheckRows(payment);

  return (
    <article className="exception-card">
      <div className="exception-top">
        <div className="exception-who">
          <div className="exception-payer-row">
            <h3 className="exception-payer">{payment.account}</h3>
            <StatusBadge status="review" />
            {showPair ? (
              <span className="pair-badge">
                <Link2 aria-hidden="true" />
                Duplicate suspected
              </span>
            ) : null}
          </div>
          <p className="exception-meta mono">
            <span>{payment.reference}</span>
            <span aria-hidden="true">·</span>
            <span>{shortDate(payment.date)}</span>
            <span aria-hidden="true">·</span>
            <span>{payment.date}</span>
          </p>
        </div>
        <p className="exception-amount mono">{moneyFor(payment.amount)}</p>
      </div>

      <p className="exception-reason">{payment.reason}</p>
      <p className="exception-remittance">
        <span className="micro-label">Checked against remittance advice</span>
        {payment.remittance}
      </p>

      <dl className="exception-check">
        {rows.map((row) => (
          <div className="exception-check-row" key={row.label}>
            <dt>{row.label}</dt>
            <dd className={`mono ${row.signed && typeof row.value === "number" && row.value !== 0 ? "is-delta" : ""}`}>
              {checkValue(row)}
            </dd>
          </div>
        ))}
      </dl>

      {related && state.pairOpen ? (
        <p className="exception-related">
          <span>Related duplicate invoice:</span>{" "}
          <button type="button" className="text-link" onClick={() => onOpenPayment(related.id)}>
            {related.reference} · {related.account} · {moneyFor(related.amount)}
          </button>
        </p>
      ) : null}

      <div className="exception-actions" data-no-row-click>
        {actions.map((action, index) => {
          const primary = index === 0;
          const dup = actionIsDuplicate(action.id);
          return (
            <Button
              key={action.id}
              type="button"
              variant={primary ? "default" : "outline"}
              className={`ledger-btn ${primary ? "ledger-btn--primary" : ""} ${dup ? "ledger-btn--duplicate" : ""}`}
              onClick={() => onAction(payment, action)}
            >
              {dup ? <Copy aria-hidden="true" /> : primary ? <Check aria-hidden="true" /> : null}
              {action.label}
            </Button>
          );
        })}
        {payment.actions?.some((action) => action.id === "keep-both") ? (
          <span className="exception-hint">Keep both asks for a reason.</span>
        ) : null}
      </div>
      <p className="swipe-hint">
        <span aria-hidden="true">←</span> Swipe left for actions
      </p>
    </article>
  );
}

function MobileSwipeCard({ payment, state, onAction, onOpenPayment, fullSwipe }) {
  const actions = payment.actions?.length ? payment.actions : FALLBACK_ACTIONS;
  const innerRef = useRef(null);
  const [height, setHeight] = useState(260);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const node = innerRef.current;
    if (!node) return undefined;
    const measure = () => {
      const next = Math.ceil(node.getBoundingClientRect().height);
      if (next > 0) setHeight(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  /* Keep the rail to two actions on a phone-width card: three actions push
   * the full-swipe commit point beyond the card width. Every action stays
   * available as a button on the card itself. */
  const swipeActions = actions.slice(0, 2).map((action) => ({
    id: action.id,
    label: SWIPE_LABELS[action.id] || action.label,
    color: actionIsDuplicate(action.id) ? SWIPE_COLORS[action.id] : actions[0].id === action.id ? "#1f1d1a" : "#5f594f",
    icon:
      action.id === "mark-duplicate" ? (
        <Copy size={17} aria-hidden="true" />
      ) : (
        <Check size={17} aria-hidden="true" />
      ),
    onSelect: () => onAction(payment, action)
  }));

  return (
    <SwipeRow
      actions={swipeActions}
      rowColor="#fffdf9"
      drawerColor="#5f594f"
      actionColor="#1f1d1a"
      textColor="#1f1d1a"
      radius={0}
      actionWidth={76}
      resistance={0.8}
      height={height}
      fullSwipe={fullSwipe}
      collapseMs={180}
      open={open}
      onOpenChange={setOpen}
      label={`${payment.account} ${payment.reference}. Swipe left for actions, or use the exception actions in the table.`}
      className="exception-swipe"
    >
      <div ref={innerRef}>
        <ExceptionCard payment={payment} state={state} onAction={onAction} onOpenPayment={onOpenPayment} />
      </div>
    </SwipeRow>
  );
}

function ExceptionSlot({ payment, state, onAction, onOpenPayment, mobile, swipeEpoch }) {
  const reduce = useReducedMotion();
  const actions = payment.actions?.length ? payment.actions : FALLBACK_ACTIONS;
  const primaryId = actions[0]?.id;
  /* Full swipe is only enabled for decisions that resolve immediately and can
   * be undone. Duplicate decisions and dialogs never commit on a full swipe. */
  const fullSwipe = primaryId === "accept-difference" || primaryId === "mark-matched";

  return (
    <motion.li
      className="exception-item"
      layout={!reduce}
      initial={false}
      exit={{ opacity: 0, height: 0, borderTopWidth: 0 }}
      transition={{ duration: reduce ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      {mobile ? (
        <MobileSwipeCard
          key={`${payment.id}-swipe-${swipeEpoch}`}
          payment={payment}
          state={state}
          onAction={onAction}
          onOpenPayment={onOpenPayment}
          fullSwipe={fullSwipe}
        />
      ) : (
        <ExceptionCard payment={payment} state={state} onAction={onAction} onOpenPayment={onOpenPayment} />
      )}
    </motion.li>
  );
}

function ClearingRow({ entry, onExpire }) {
  const reduce = useReducedMotion();
  const [ticked, setTicked] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setTicked(true), 30);
    const t2 = setTimeout(() => onExpire(entry.key), 950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [entry.key, onExpire]);

  return (
    <motion.li
      className="exception-clearing"
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, borderTopWidth: 0 }}
      transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="clearing-check" inert={true}>
        <SpringCheck
          checked={ticked}
          onChange={() => {}}
          label={`Cleared · ${entry.payment.account} · ${entry.label}`}
          color="var(--ink)"
          fillColor="var(--ink)"
          checkColor="#fffdf9"
          boxSize={24}
          boxRadius={6}
          fontSize={15}
          bounce={0.18}
          strike="none"
        />
      </span>
    </motion.li>
  );
}

export default function ExceptionsPanel({
  state,
  onExceptionAction,
  onOpenPayment,
  onExport,
  swipeEpoch = 0
}) {
  const mobile = useIsMobile();
  const reduce = useReducedMotion();
  const [clearing, setClearing] = useState([]);
  const prevReviewRef = useRef(null);
  const counterRef = useRef(0);

  useEffect(() => {
    const currentReview = state.review;
    const currentIds = currentReview.map((payment) => payment.id);
    const previousIds = prevReviewRef.current;
    if (previousIds) {
      const removed = previousIds.filter((id) => !currentIds.includes(id));
      if (removed.length) {
        const entries = removed.map((id) => {
          const payment = state.byId[id];
          return {
            key: `${id}-${++counterRef.current}`,
            payment,
            label: payment?.decision || "Decision recorded"
          };
        });
        setClearing((existing) => [...existing, ...entries]);
      }
    }
    prevReviewRef.current = currentIds;
  }, [state.review, state.byId]);

  const handleExpire = useCallback((key) => {
    setClearing((existing) => existing.filter((entry) => entry.key !== key));
  }, []);

  const resolvedCount = Math.min(INITIAL_EXCEPTIONS, state.resolvedCount);
  const progress = INITIAL_EXCEPTIONS ? (resolvedCount / INITIAL_EXCEPTIONS) * 100 : 100;
  const queueEmpty = state.review.length === 0 && clearing.length === 0;

  return (
    <section className="panel exceptions-panel" id="exceptions" aria-labelledby="exceptionsTitle">
      <div className="panel-head exceptions-head">
        <div>
          <p className="eyebrow">Needs review</p>
          <h2 id="exceptionsTitle" className="section-title">
            {queueEmpty ? "No exceptions. Export is ready." : "Exceptions waiting for a decision"}
          </h2>
          <p className="panel-sub">
            Each decision updates the match rate, payments table and activity log immediately. Decisions stay in
            this browser and can be undone.
          </p>
        </div>
        <div className="exceptions-progress">
          <div className="progress-copy">
            <span>Morning exceptions decided</span>
            <strong className="mono">
              {resolvedCount} of {INITIAL_EXCEPTIONS}
            </strong>
          </div>
          <ProgressRoot value={progress} className="ui-progress" aria-label="Morning exceptions decided">
            <ProgressIndicator
              className="ui-progress-indicator"
              style={{ transform: `translateX(-${100 - progress}%)` }}
            />
          </ProgressRoot>
          {state.exceptions > INITIAL_EXCEPTIONS ? (
            <p className="progress-extra mono">
              {state.exceptions} open now · {state.exceptions - INITIAL_EXCEPTIONS} added from the payments table
            </p>
          ) : null}
        </div>
      </div>

      <ul className="exception-list" aria-live="polite">
        <AnimatePresence initial={false}>
          {state.review.map((payment) => (
            <ExceptionSlot
              key={payment.id}
              payment={payment}
              state={state}
              onAction={onExceptionAction}
              onOpenPayment={onOpenPayment}
              mobile={mobile}
              swipeEpoch={swipeEpoch}
            />
          ))}
          {clearing.map((entry) => (
            <ClearingRow key={entry.key} entry={entry} onExpire={handleExpire} />
          ))}
        </AnimatePresence>
      </ul>

      {queueEmpty ? (
        <motion.div
          className="exceptions-empty"
          initial={reduce ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <p className="exceptions-empty-title">No exceptions. Export is ready.</p>
          <p className="exceptions-empty-copy">
            All {DATA.meta.totalPayments.toLocaleString("en-US")} payments are cleared for this sample close. Review
            the totals, then export the ledger for Friday.
          </p>
          <div className="exceptions-empty-actions">
            <Button
              type="button"
              className="ledger-btn ledger-btn--primary"
              onClick={onExport}
              disabled={state.exceptions > 0}
            >
              <FileDown aria-hidden="true" />
              Export ledger
            </Button>
          </div>
        </motion.div>
      ) : null}
    </section>
  );
}
