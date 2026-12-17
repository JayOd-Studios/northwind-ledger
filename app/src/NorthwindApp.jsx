"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Toast } from "@animate-ui/react/primitives/base-ui/toast";
import { Provider as TooltipProvider } from "@animate-ui/react/primitives/radix-ui/tooltip";
import {
  Root as RadioGroupRoot,
  Item as RadioGroupItem,
  Indicator as RadioGroupIndicator
} from "@animate-ui/react/primitives/radix-ui/radio-group";
import { Copy, RotateCcw } from "lucide-react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import AppSidebar, { MobileBottomNav } from "@/components/app-sidebar";
import SiteHeader from "@/components/site-header";
import LedgerHero from "@/components/ledger/LedgerHero";
import SectionCards from "@/components/section-cards";
import ChartAreaInteractive from "@/components/chart-area-interactive";
import ExceptionsPanel from "@/components/ledger/ExceptionsPanel";
import DataTable from "@/components/data-table";
import ActivityPanel from "@/components/ledger/ActivityPanel";
import ExportPanel from "@/components/ledger/ExportPanel";
import SettingsPanel from "@/components/ledger/SettingsPanel";
import LedgerDialog from "@/components/ledger/LedgerDialog";
import PaymentDrawer from "@/components/ledger/PaymentDrawer";
import CommandPalette from "@/components/ledger/CommandPalette";
import { ToastHost } from "@/components/ledger/ToastHost";
import { DATA } from "./data.js";
import { moneyFor, signedMoney, statusLabel } from "./lib/format.js";
import {
  SEED_ACTIVITY,
  buildCsv,
  clearSaved,
  csvFilename,
  deriveState,
  loadSaved,
  nextTimestamp,
  saveState
} from "./lib/ledger.js";

let localUid = 0;
function uid(prefix = "entry") {
  localUid += 1;
  if (typeof crypto !== "undefined" && crypto.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${localUid}`;
}

function remainingSentence(remaining) {
  if (remaining === 0) return "All payments are matched. Export is ready.";
  return `${remaining} ${remaining === 1 ? "exception" : "exceptions"} remaining.`;
}

export default function NorthwindApp() {
  return (
    <Toast.Provider timeout={10000} limit={3} swipeDirection={["down", "right"]}>
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={180}>
          <LedgerWorkspace />
        </TooltipProvider>
      </MotionConfig>
      <ToastHost />
    </Toast.Provider>
  );
}

function LedgerWorkspace() {
  const toast = Toast.useToastManager();

  const [overrides, setOverrides] = useState({});
  const [activity, setActivity] = useState(SEED_ACTIVITY);
  const [totalsReviewed, setTotalsReviewed] = useState(false);
  const [exported, setExported] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [active, setActive] = useState("ledger");
  const [drawerPaymentId, setDrawerPaymentId] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [swipeEpoch, setSwipeEpoch] = useState(0);

  const [manualTarget, setManualTarget] = useState(null);
  const [manualRef, setManualRef] = useState("");
  const [duplicateTarget, setDuplicateTarget] = useState(null);
  const [keepBothTarget, setKeepBothTarget] = useState(null);
  const [keepBothReason, setKeepBothReason] = useState("");
  const [keepBothError, setKeepBothError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);

  const overridesRef = useRef(overrides);
  const activityRef = useRef(activity);
  const keepBothFieldRef = useRef(null);

  const state = useMemo(() => deriveState(overrides), [overrides]);

  const commitOverrides = useCallback((next) => {
    overridesRef.current = next;
    setOverrides(next);
  }, []);

  const commitActivity = useCallback((next) => {
    activityRef.current = next;
    setActivity(next);
  }, []);

  /* Load decisions persisted in this browser after first paint, so server
   * markup and JavaScript-off views always show the true sample values. */
  useEffect(() => {
    const saved = loadSaved();
    if (saved) {
      overridesRef.current = saved.overrides;
      activityRef.current = saved.activity;
      setOverrides(saved.overrides);
      setActivity(saved.activity);
      setTotalsReviewed(saved.totalsReviewed);
      setExported(saved.exported);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState({ overrides, activity, totalsReviewed, exported });
  }, [hydrated, overrides, activity, totalsReviewed, exported]);

  /* Active section for the sidebar and phone bottom navigation. */
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const ids = ["ledger", "exceptions", "payments", "activity", "export", "settings"];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActive(visible[0].target.id);
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: [0, 0.15, 0.5, 1] }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const navigate = useCallback((id) => {
    setActive(id);
    const target = document.getElementById(id);
    if (!target) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    try {
      window.history.replaceState(null, "", `#${id}`);
    } catch {
      /* ignore */
    }
  }, []);

  const openPayment = useCallback((id) => {
    setDrawerPaymentId(id);
  }, []);

  const showUndoToast = useCallback(
    (title, description, entryId, timeout = 10000) => {
      toast.add({
        title,
        description,
        timeout,
        actionProps: {
          children: "Undo",
          onClick: () => undoActivity(entryId)
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toast]
  );

  function resolveDecision(paymentId, decision, options = {}) {
    const currentState = deriveState(overridesRef.current);
    const payment = currentState.byId[paymentId];
    if (!payment) return;
    const prev = overridesRef.current[paymentId] ?? null;
    const at = nextTimestamp(activityRef.current);
    const nextOverride = {
      ...(prev || {}),
      status: decision.status,
      decision: decision.decision,
      decisionNote: decision.decisionNote || "",
      referenceSelected: decision.referenceSelected || "",
      decidedAt: at,
      statusChangedAt: at
    };
    const nextOverrides = { ...overridesRef.current, [paymentId]: nextOverride };
    const nextState = deriveState(nextOverrides);
    const remaining = nextState.exceptions;
    const entryId = uid("decision");
    const entry = {
      id: entryId,
      at,
      kind: "decision",
      paymentId,
      invoice: payment.reference,
      text: `${payment.account} · ${decision.decision}`,
      detail: `${payment.reference} · ${moneyFor(payment.amount)} · ${remainingSentence(remaining)}`,
      shortText: `${payment.account} · ${decision.decision}`,
      undo: { overrides: { [paymentId]: prev } }
    };
    commitOverrides(nextOverrides);
    commitActivity([entry, ...activityRef.current]);
    setExported(false);
    setTotalsReviewed(false);
    if (!options.silentToast) {
      showUndoToast(
        options.toastTitle || "Exception cleared",
        `${payment.account} · ${decision.decision}. ${remainingSentence(remaining)}`,
        entryId
      );
    }
  }

  function setStatuses(ids, status) {
    const currentOverrides = overridesRef.current;
    const currentState = deriveState(currentOverrides);
    const changed = ids.filter((id) => currentState.byId[id] && currentState.byId[id].status !== status);
    if (!changed.length) {
      toast.add({
        title: "No status changes",
        description: `${ids.length === 1 ? "That payment already has" : "Those payments already have"} status ${statusLabel(status)}.`,
        timeout: 4000
      });
      return;
    }
    const at = nextTimestamp(activityRef.current);
    const nextOverrides = { ...currentOverrides };
    const prevSnapshots = {};
    const refs = [];
    let single = null;
    let singlePrevStatus = null;
    for (const id of changed) {
      const payment = currentState.byId[id];
      const prev = currentOverrides[id] ?? null;
      prevSnapshots[id] = prev;
      refs.push(payment.reference);
      if (changed.length === 1) {
        single = payment;
        singlePrevStatus = payment.status;
      }
      let decision = "";
      let decisionNote = "";
      if (status === "review") {
        decision = "";
        decisionNote = "";
      } else if (status === "duplicate") {
        decision = "Marked duplicate";
        decisionNote = "Marked duplicate; counts as cleared for this close.";
      } else {
        decision = payment.status === "review" ? "Marked matched" : "Status set to Matched";
        decisionNote =
          payment.status === "duplicate"
            ? "Changed from Duplicate to Matched in the payments table."
            : "Marked matched from the payments table.";
      }
      nextOverrides[id] = {
        ...(prev || {}),
        status,
        decision,
        decisionNote,
        referenceSelected: status === "review" ? "" : prev?.referenceSelected || "",
        decidedAt: status === "review" ? "" : at,
        statusChangedAt: at
      };
    }
    const nextState = deriveState(nextOverrides);
    const remaining = nextState.exceptions;
    const entryId = uid("status");
    const singleText = single
      ? `${single.account} · status changed to ${statusLabel(status)}`
      : `${changed.length} payments · status changed to ${statusLabel(status)}`;
    const entry = {
      id: entryId,
      at,
      kind: changed.length === 1 ? "status" : "bulk",
      paymentId: single ? single.id : undefined,
      invoice: refs.join(", "),
      text: singleText,
      detail: single
        ? `${single.reference} · ${moneyFor(single.amount)} · from ${statusLabel(singlePrevStatus)} to ${statusLabel(status)}. ${remainingSentence(remaining)}`
        : `${refs.join(", ")} · from current statuses to ${statusLabel(status)}. ${remainingSentence(remaining)}`,
      shortText: singleText,
      undo: { overrides: prevSnapshots }
    };
    commitOverrides(nextOverrides);
    commitActivity([entry, ...activityRef.current]);
    setExported(false);
    setTotalsReviewed(false);
    showUndoToast(
      changed.length === 1 ? "Status updated" : "Bulk status updated",
      `${
        single
          ? `${single.account} → ${statusLabel(status)}`
          : `${changed.length} payments → ${statusLabel(status)}`
      }. ${remainingSentence(remaining)}`,
      entryId
    );
  }

  function undoActivity(entryId) {
    const currentActivity = activityRef.current;
    const entry = currentActivity.find((item) => item.id === entryId);
    if (!entry?.undo) return;
    const nextOverrides = { ...overridesRef.current };
    Object.entries(entry.undo.overrides).forEach(([id, snapshot]) => {
      if (snapshot == null) delete nextOverrides[id];
      else nextOverrides[id] = snapshot;
    });
    const at = nextTimestamp(currentActivity);
    const undoEntry = {
      id: uid("undo"),
      at,
      kind: "undo",
      text: `Undid: ${entry.shortText || entry.text}`,
      detail: "Restored the previous status and decision for this payment."
    };
    const nextActivity = [undoEntry, ...currentActivity.filter((item) => item.id !== entryId)];
    commitOverrides(nextOverrides);
    commitActivity(nextActivity);
    setExported(false);
    setTotalsReviewed(false);
    toast.add({
      title: "Change undone",
      description: `${entry.shortText || entry.text} restored.`,
      timeout: 4000
    });
  }

  function handleExceptionAction(payment, action) {
    const id = action.id;
    if (id === "accept-difference") {
      resolveDecision(payment.id, {
        status: "matched",
        decision: "Accepted $12.00 difference",
        decisionNote: "Payment $3,410.00 accepted against invoice total $3,398.00; the $12.00 overpayment is accepted."
      });
      return;
    }
    if (id === "request-invoice") {
      resolveDecision(payment.id, {
        status: "matched",
        decision: "Requested corrected invoice",
        decisionNote: "Asked Ridgeway Studio for a corrected invoice for the $12.00 difference; recorded as cleared for this close."
      });
      return;
    }
    if (id === "request-reference") {
      resolveDecision(payment.id, {
        status: "matched",
        decision: "Requested missing reference",
        decisionNote: "Asked Bell & Sons for the missing invoice reference; recorded as cleared for this close."
      });
      return;
    }
    if (id === "escalate") {
      resolveDecision(payment.id, {
        status: "matched",
        decision: "Escalated to finance lead",
        decisionNote: "Escalated for follow-up; recorded as cleared for this close."
      });
      return;
    }
    if (id === "manual-match") {
      setManualTarget(payment.id);
      setManualRef("");
      return;
    }
    if (id === "mark-duplicate") {
      setDuplicateTarget(payment.id);
      return;
    }
    if (id === "keep-both") {
      setKeepBothTarget(payment.id);
      setKeepBothReason("");
      setKeepBothError("");
      return;
    }
    if (id === "mark-matched" || id === "mark-matched-generic") {
      resolveDecision(payment.id, {
        status: "matched",
        decision: "Marked matched",
        decisionNote: "Marked matched from Needs review."
      });
    }
  }

  function clearExceptionFromCommand(payment) {
    const fresh = deriveState(overridesRef.current).byId[payment.id];
    if (!fresh || fresh.status !== "review") return;
    const primary = fresh.actions?.find((action) => action.primary) || fresh.actions?.[0] || { id: "mark-matched" };
    handleExceptionAction(fresh, primary);
  }

  function confirmManualMatch() {
    if (!manualTarget || !manualRef) return;
    const payment = deriveState(overridesRef.current).byId[manualTarget];
    if (!payment) {
      setManualTarget(null);
      return;
    }
    const option = payment.referenceOptions?.find((item) => item.value === manualRef);
    const reference = manualRef;
    setManualTarget(null);
    setManualRef("");
    setSwipeEpoch((value) => value + 1);
    resolveDecision(manualTarget, {
      status: "matched",
      decision: `Matched manually to ${reference}`,
      decisionNote: `Reference ${reference} selected from ${payment.referenceOptions?.length || 1} open Bell & Sons invoices${option ? ` (${option.label})` : ""}.`,
      referenceSelected: reference
    });
  }

  function confirmDuplicate() {
    if (!duplicateTarget) return;
    const target = duplicateTarget;
    const freshState = deriveState(overridesRef.current);
    const payment = freshState.byId[target];
    setDuplicateTarget(null);
    setSwipeEpoch((value) => value + 1);
    if (!payment) return;
    const related = payment.duplicateOf ? freshState.byId[payment.duplicateOf] : null;
    resolveDecision(target, {
      status: "duplicate",
      decision: "Marked duplicate",
      decisionNote: related
        ? `Duplicate of ${related.reference} · ${related.account} · ${moneyFor(related.amount)}. Counted as cleared for this close.`
        : "Marked duplicate; counted as cleared for this close."
    });
  }

  function confirmKeepBoth() {
    if (!keepBothTarget) return;
    const reason = keepBothReason.trim();
    if (!reason) {
      setKeepBothError("Enter a reason to keep both payments.");
      keepBothFieldRef.current?.focus();
      return;
    }
    const target = keepBothTarget;
    setKeepBothTarget(null);
    setKeepBothReason("");
    setKeepBothError("");
    setSwipeEpoch((value) => value + 1);
    resolveDecision(target, {
      status: "matched",
      decision: "Kept both payments",
      decisionNote: reason
    });
  }

  function handleTotalsReviewed(next) {
    setTotalsReviewed(Boolean(next));
    if (!next) setExported(false);
  }

  function exportCsv() {
    const currentState = deriveState(overridesRef.current);
    if (currentState.exceptions > 0) {
      toast.add({
        title: "Export locked",
        description: `${currentState.exceptions} ${
          currentState.exceptions === 1 ? "exception remains" : "exceptions remain"
        }. Clear ${currentState.exceptions === 1 ? "it" : "them"} before exporting.`,
        timeout: 5000
      });
      navigate("export");
      return;
    }
    const csv = buildCsv(currentState.payments);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = csvFilename();
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);

    setExported(true);
    const at = nextTimestamp(activityRef.current);
    const entry = {
      id: uid("export"),
      at,
      kind: "export",
      text: "Ledger CSV exported for Friday close",
      detail: `${currentState.payments.length} sample rows · ${moneyFor(currentState.balance)} balance · ${
        currentState.exceptions
      } exceptions · matches the current table state.`
    };
    commitActivity([entry, ...activityRef.current]);
    toast.add({
      title: "Ledger CSV exported",
      description: `${currentState.payments.length} sample rows · ${moneyFor(currentState.balance)} balance · matches the current table state.`,
      timeout: 6000
    });
  }

  function resetSampleData() {
    clearSaved();
    const seed = SEED_ACTIVITY.map((entry) => ({ ...entry }));
    commitOverrides({});
    commitActivity(seed);
    setTotalsReviewed(false);
    setExported(false);
    setDrawerPaymentId(null);
    setResetOpen(false);
    setManualTarget(null);
    setDuplicateTarget(null);
    setKeepBothTarget(null);
    setKeepBothError("");
    setSwipeEpoch((value) => value + 1);
    toast.add({
      title: "Sample data restored",
      description: "Three exceptions reopened; decisions, status changes and activity cleared from this browser.",
      timeout: 6000
    });
  }

  const closeStep = state.exceptions > 0 ? 1 : !totalsReviewed ? 2 : !exported ? 3 : 5;
  const selectedPayment = drawerPaymentId ? state.byId[drawerPaymentId] : null;
  const manualPayment = manualTarget ? state.byId[manualTarget] : null;
  const duplicatePayment = duplicateTarget ? state.byId[duplicateTarget] : null;
  const duplicateRelated = duplicatePayment?.duplicateOf ? state.byId[duplicatePayment.duplicateOf] : null;
  const keepBothPayment = keepBothTarget ? state.byId[keepBothTarget] : null;
  const keepBothRelated = keepBothPayment?.duplicateOf ? state.byId[keepBothPayment.duplicateOf] : null;

  return (
    <div className="ledger-app">
      <a className="skip-link" href="#ledger">
        Skip to ledger
      </a>

      <SidebarProvider
        defaultOpen
        style={{ "--sidebar-width": "15rem", "--sidebar-width-icon": "3.25rem" }}
      >
        <AppSidebar active={active} onNavigate={navigate} exceptionsCount={state.exceptions} />
        <SidebarInset className="ledger-inset">
          <SiteHeader onOpenCommand={() => setCommandOpen(true)} />
          <div className="ledger-content">
            <div id="ledger" className="ledger-section-group">
              <LedgerHero state={state} />
              <SectionCards state={state} />
              <ChartAreaInteractive />
            </div>

            <ExceptionsPanel
              state={state}
              onExceptionAction={handleExceptionAction}
              onOpenPayment={openPayment}
              onExport={exportCsv}
              swipeEpoch={swipeEpoch}
            />

            <DataTable state={state} onOpenPayment={openPayment} onSetStatuses={setStatuses} />

            <ActivityPanel activity={activity} onUndo={undoActivity} onResetRequest={() => setResetOpen(true)} />

            <ExportPanel
              state={state}
              closeStep={closeStep}
              totalsReviewed={totalsReviewed}
              exported={exported}
              onToggleTotals={handleTotalsReviewed}
              onExport={exportCsv}
              onNavigate={navigate}
            />

            <SettingsPanel state={state} onResetRequest={() => setResetOpen(true)} />

            <footer className="ledger-footer">
              <p>
                <strong>Northwind Ledger is a fictional company.</strong> Sample close · Friday 6 November 2026 ·
                Sample data as of 3 Nov 2026 09:41 · Decisions stay in this browser.
              </p>
              <p className="mono">
                Light ledger only · no server, no tracking · portfolio sample built by JayOd Studios.
              </p>
            </footer>
          </div>
        </SidebarInset>
      </SidebarProvider>

      <MobileBottomNav active={active} onNavigate={navigate} exceptionsCount={state.exceptions} />

      <PaymentDrawer
        payment={selectedPayment}
        state={state}
        onClose={() => setDrawerPaymentId(null)}
        onOpenPayment={openPayment}
      />

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        state={state}
        onOpenPayment={openPayment}
        onClearException={clearExceptionFromCommand}
        onExport={exportCsv}
        onNavigate={navigate}
        onResetRequest={() => setResetOpen(true)}
      />

      <LedgerDialog
        open={Boolean(manualPayment)}
        onOpenChange={(open) => {
          if (!open) {
            setManualTarget(null);
            setManualRef("");
            setSwipeEpoch((value) => value + 1);
          }
        }}
        title={manualPayment ? `Match manually · ${manualPayment.reference}` : "Match manually"}
        description={
          manualPayment
            ? `${manualPayment.account} · ${moneyFor(manualPayment.amount)}. The remittance advice has no invoice number; pick the reference to match.`
            : ""
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className="ledger-btn"
              onClick={() => {
                setManualTarget(null);
                setManualRef("");
                setSwipeEpoch((value) => value + 1);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="ledger-btn ledger-btn--primary"
              onClick={confirmManualMatch}
              disabled={!manualRef}
            >
              Match payment
            </Button>
          </>
        }
      >
        {manualPayment ? (
          <>
            <p className="dialog-copy">{manualPayment.remittance}</p>
            <p className="dialog-copy dialog-copy--muted">
              {manualPayment.note} Choose the Bell &amp; Sons invoice this payment settles.
            </p>
            <RadioGroupRoot
              value={manualRef}
              onValueChange={setManualRef}
              className="radio-group"
              aria-label="Reference picker"
            >
              {(manualPayment.referenceOptions || []).map((option) => (
                <label className="radio-row" key={option.value} data-checked={manualRef === option.value}>
                  <RadioGroupItem value={option.value} className="ui-radio">
                    <RadioGroupIndicator className="ui-radio-indicator" />
                  </RadioGroupItem>
                  <span className="radio-copy">
                    <strong>{option.value}</strong>
                    <small>{option.label}</small>
                  </span>
                </label>
              ))}
            </RadioGroupRoot>
            {manualRef ? (
              <p className="dialog-note">
                Matching to <span className="mono">{manualRef}</span> clears the exception, sets the table status to
                Matched and can be undone for ten seconds.
              </p>
            ) : (
              <p className="dialog-note">Select one reference to continue. Match payment stays disabled until you do.</p>
            )}
          </>
        ) : null}
      </LedgerDialog>

      <LedgerDialog
        open={Boolean(duplicatePayment)}
        onOpenChange={(open) => {
          if (!open) {
            setDuplicateTarget(null);
            setSwipeEpoch((value) => value + 1);
          }
        }}
        title={duplicatePayment ? `Mark ${duplicatePayment.reference} as duplicate?` : "Mark duplicate?"}
        description={
          duplicatePayment
            ? `${duplicatePayment.account} · ${moneyFor(duplicatePayment.amount)}. Duplicate decisions always need confirmation and can be undone from the toast or activity log.`
            : ""
        }
        size="sm"
        tone="duplicate"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className="ledger-btn"
              onClick={() => {
                setDuplicateTarget(null);
                setSwipeEpoch((value) => value + 1);
              }}
            >
              Cancel
            </Button>
            <Button type="button" className="ledger-btn ledger-btn--duplicate" onClick={confirmDuplicate}>
              <Copy aria-hidden="true" />
              Mark duplicate
            </Button>
          </>
        }
      >
        {duplicatePayment ? (
          <>
            <p className="dialog-copy">{duplicatePayment.remittance}</p>
            {duplicateRelated ? (
              <div className="confirm-refs">
                <span className="micro-label">Duplicate of</span>
                <p className="mono">
                  {duplicateRelated.reference} · {duplicateRelated.account} · {moneyFor(duplicateRelated.amount)}
                </p>
              </div>
            ) : null}
            <p className="dialog-note dialog-note--warn">
              This keeps {duplicateRelated?.reference || "the earlier payment"} as the live payment and records{" "}
              {duplicatePayment.reference} as a duplicate. It counts as cleared for this close.
            </p>
          </>
        ) : null}
      </LedgerDialog>

      <LedgerDialog
        open={Boolean(keepBothPayment)}
        onOpenChange={(open) => {
          if (!open) {
            setKeepBothTarget(null);
            setKeepBothReason("");
            setKeepBothError("");
            setSwipeEpoch((value) => value + 1);
          }
        }}
        title={keepBothPayment ? `Keep both · ${keepBothPayment.reference}` : "Keep both payments"}
        description={
          keepBothPayment
            ? `${keepBothPayment.account} · ${moneyFor(keepBothPayment.amount)}. Keep both payments only with a reason recorded for the audit trail.`
            : ""
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className="ledger-btn"
              onClick={() => {
                setKeepBothTarget(null);
                setKeepBothReason("");
                setKeepBothError("");
                setSwipeEpoch((value) => value + 1);
              }}
            >
              Cancel
            </Button>
            <Button type="button" className="ledger-btn ledger-btn--primary" onClick={confirmKeepBoth}>
              Keep both
            </Button>
          </>
        }
      >
        {keepBothPayment ? (
          <>
            <p className="dialog-copy">{keepBothPayment.remittance}</p>
            {keepBothRelated ? (
              <div className="confirm-refs">
                <span className="micro-label">Linked invoice</span>
                <p className="mono">
                  {keepBothRelated.reference} · {keepBothRelated.account} · {moneyFor(keepBothRelated.amount)}
                </p>
              </div>
            ) : null}
            <div className="form-field">
              <label htmlFor="keepBothReason" className="form-label">
                Reason for keeping both <span className="form-required">(required)</span>
              </label>
              <textarea
                id="keepBothReason"
                ref={keepBothFieldRef}
                className={`ledger-textarea ${keepBothError ? "is-invalid" : ""}`}
                rows={3}
                maxLength={240}
                value={keepBothReason}
                onChange={(event) => {
                  setKeepBothReason(event.target.value);
                  if (keepBothError) setKeepBothError("");
                }}
                placeholder="e.g. Two separate milestones were invoiced at the same amount."
                aria-invalid={Boolean(keepBothError)}
                aria-describedby={`keepBothHelp${keepBothError ? " keepBothError" : ""}`}
              />
              <p id="keepBothHelp" className="form-help">
                A reason is required before both payments can stay in the ledger. {keepBothReason.trim().length}/240
                characters used.
              </p>
              {keepBothError ? (
                <p id="keepBothError" className="form-error" role="alert">
                  {keepBothError}
                </p>
              ) : null}
            </div>
            <p className="dialog-note">
              Keeping both sets {keepBothPayment.reference} to Matched, removes the duplicate warning from both rows
              and records your reason in the activity log. The whole change can be undone.
            </p>
          </>
        ) : null}
      </LedgerDialog>

      <LedgerDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset sample data?"
        description="This restores the original three exceptions and clears every decision, status change, activity entry and checklist step saved in this browser. It cannot be undone."
        size="sm"
        tone="duplicate"
        footer={
          <>
            <Button type="button" variant="outline" className="ledger-btn" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button type="button" className="ledger-btn ledger-btn--danger" onClick={resetSampleData}>
              <RotateCcw aria-hidden="true" />
              Reset sample data
            </Button>
          </>
        }
      >
        <div className="confirm-summary">
          <div>
            <span className="micro-label">Current session</span>
            <p className="mono">
              {state.exceptions} open · {state.decisionCount} decisions recorded
            </p>
          </div>
          <div>
            <span className="micro-label">After reset</span>
            <p className="mono">3 open · Ridgeway Studio, Bell &amp; Sons, Pennant Group</p>
          </div>
          <div>
            <span className="micro-label">Balance after reset</span>
            <p className="mono">
              {moneyFor(state.balance)} ({signedMoney(DATA.meta.balanceChange)} vs last month)
            </p>
          </div>
        </div>
      </LedgerDialog>
    </div>
  );
}
