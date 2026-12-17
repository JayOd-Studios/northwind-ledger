"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, useReducedMotion } from "motion/react";

import { DATA } from "./data.js";
import {
  INITIAL_REVIEW_COUNT,
  INITIAL_STATUSES,
  SEED_ACTIVITY,
  STORAGE_KEY,
  THEME_KEY,
  comparePayments,
  haystack,
  loadSaved,
  saveState
} from "./lib/ledger.js";
import { moneyFor, shortDate } from "./lib/format.js";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import ReconHero from "./components/ReconHero.jsx";
import Summary from "./components/Summary.jsx";
import ChartPanel from "./components/ChartPanel.jsx";
import ReviewPanel from "./components/ReviewPanel.jsx";
import LedgerPanel from "./components/LedgerPanel.jsx";
import ActivityPanel from "./components/ActivityPanel.jsx";
import MatchDialog from "./components/MatchDialog.jsx";
import Toast from "./components/Toast.jsx";

export default function NorthwindApp() {
  const [statuses, setStatuses] = useState(INITIAL_STATUSES);
  const [activity, setActivity] = useState([SEED_ACTIVITY]);
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() => new Set());
  const [dialogId, setDialogId] = useState(null);
  const [toast, setToast] = useState({
    visible: false,
    show: false,
    message: "",
    actionLabel: "",
    action: null
  });
  const [theme, setTheme] = useState("dark");
  const [navOpen, setNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [inLocalGallery, setInLocalGallery] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const reduceMotion = Boolean(useReducedMotion());
  const queryRef = useRef(null);
  const sidebarRef = useRef(null);
  const dialogRef = useRef(null);
  const keepBtnRef = useRef(null);
  const selectAllRef = useRef(null);
  const toastTimer = useRef(null);
  const toastHideTimer = useRef(null);
  const restoreFocusRef = useRef(false);

  const allPayments = useMemo(
    () =>
      DATA.payments.map((payment) => ({
        ...payment,
        status: statuses[payment.id] || payment.status
      })),
    [statuses]
  );

  const reviewPayments = useMemo(
    () => allPayments.filter((payment) => payment.status === "review"),
    [allPayments]
  );

  const clearedCount = DATA.meta.cleared + INITIAL_REVIEW_COUNT - reviewPayments.length;

  const visiblePayments = useMemo(() => {
    const term = query.trim().toLowerCase();
    return allPayments
      .filter((payment) => {
        if (filter !== "all" && payment.status !== filter) return false;
        if (!term) return true;
        return haystack(payment).includes(term);
      })
      .sort(comparePayments(sortKey, sortDir));
  }, [allPayments, filter, query, sortKey, sortDir]);

  const nextPayment = reviewPayments[0] || null;
  const percent = DATA.meta.totalPayments
    ? (clearedCount / DATA.meta.totalPayments) * 100
    : 0;
  const dialogPayment =
    allPayments.find((payment) => payment.id === dialogId) ||
    reviewPayments[0] ||
    allPayments[0];

  /* ---------- Mount, persistence and viewport ---------- */

  useEffect(() => {
    const storedTheme = document.documentElement.getAttribute("data-theme");
    setTheme(storedTheme === "light" ? "light" : "dark");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", storedTheme === "light" ? "#f4efe4" : "#0c121c");

    setInLocalGallery(
      !window.location.hostname.endsWith(".github.io") &&
        window.location.pathname.includes("/northwind-ledger/")
    );

    const saved = loadSaved();
    if (saved.statuses && typeof saved.statuses === "object") {
      setStatuses((previous) => {
        const next = { ...previous };
        Object.keys(INITIAL_STATUSES).forEach((id) => {
          const value = saved.statuses[id];
          if (value === "matched" || value === "review") next[id] = value;
        });
        return next;
      });
    }
    if (Array.isArray(saved.activity)) {
      const savedActivity = saved.activity
        .filter(
          (entry) =>
            entry && typeof entry.at === "string" && typeof entry.text === "string"
        )
        .slice(0, 8);
      if (savedActivity.length) setActivity(savedActivity);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(statuses, activity);
  }, [statuses, activity, hydrated]);

  useEffect(() => {
    document.body.classList.toggle("nav-open", navOpen);
    return () => document.body.classList.remove("nav-open");
  }, [navOpen]);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 960px)");
    const update = () => {
      setIsMobile(mobileQuery.matches);
      if (!mobileQuery.matches) {
        restoreFocusRef.current = false;
        setNavOpen(false);
      }
    };
    update();
    mobileQuery.addEventListener?.("change", update);
    return () => mobileQuery.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (navOpen) {
      sidebarRef.current?.querySelector("nav a")?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      document.getElementById("menuBtn")?.focus();
    }
  }, [navOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogId) {
      if (!dialog.open) {
        dialog.returnValue = "";
        dialog.showModal();
        keepBtnRef.current?.focus();
      }
    } else if (dialog.open) {
      dialog.close("cancel");
    }
  }, [dialogId]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const active = document.activeElement;
      const tag = active ? active.tagName : "";
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag);

      if (event.key === "Escape" && navOpen) {
        closeNav(true);
        return;
      }

      if (event.key === "Escape" && active === queryRef.current && query) {
        setQuery("");
        return;
      }

      if (
        event.key === "/" &&
        !typing &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !dialogRef.current?.open
      ) {
        event.preventDefault();
        queryRef.current?.focus();
        queryRef.current?.select();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [navOpen, query]);

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
      window.clearTimeout(toastHideTimer.current);
    },
    []
  );

  /* ---------- Navigation and theme ---------- */

  function closeNav(restoreFocus = true) {
    restoreFocusRef.current = restoreFocus;
    setNavOpen(false);
  }

  function handleToggleNav() {
    if (navOpen) closeNav(true);
    else setNavOpen(true);
  }

  function handleNavClick() {
    if (navOpen) closeNav(false);
  }

  function handleThemeToggle() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "light" ? "#f4efe4" : "#0c121c");
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      /* The theme still changes for this visit. */
    }
  }

  /* ---------- Toast and activity ---------- */

  function hideToast() {
    setToast((current) => ({ ...current, show: false }));
    window.clearTimeout(toastHideTimer.current);
    toastHideTimer.current = window.setTimeout(() => {
      setToast((current) => ({
        ...current,
        visible: false,
        action: null,
        actionLabel: ""
      }));
    }, 220);
  }

  function showToast(message, actionLabel = "", action = null) {
    window.clearTimeout(toastTimer.current);
    window.clearTimeout(toastHideTimer.current);
    setToast({ visible: true, show: false, message, actionLabel, action });
    window.requestAnimationFrame(() => {
      setToast((current) => ({ ...current, show: true }));
    });
    toastTimer.current = window.setTimeout(hideToast, actionLabel ? 7000 : 3800);
  }

  function handleToastAction() {
    const action = toast.action;
    hideToast();
    if (action) action();
  }

  function addActivity(text) {
    const entry = { at: new Date().toISOString(), text };
    setActivity((previous) => [entry, ...previous].slice(0, 8));
    return entry;
  }

  function undoChanges(previous, entries, message) {
    setStatuses((current) => ({ ...current, ...previous }));
    setActivity((current) => current.filter((entry) => !entries.includes(entry)));
    showToast(message);
  }

  /* ---------- Status changes ---------- */

  function restoreFocus(id) {
    const statusButton = document.querySelector(`.status[data-id="${id}"]`);
    if (statusButton) {
      statusButton.focus();
      return;
    }
    const nextReview = document.querySelector(".review-open");
    if (nextReview) {
      nextReview.focus();
      return;
    }
    const reviewAll = document.getElementById("reviewAll");
    if (reviewAll && !reviewAll.disabled) {
      reviewAll.focus();
      return;
    }
    document.getElementById("exportCsv")?.focus();
  }

  function setStatus(id, next, options = {}) {
    const payment = DATA.payments.find((item) => item.id === id);
    if (!payment) return;
    const previous = statuses[id] || payment.status;
    if (previous === next) return;

    setStatuses((current) => ({ ...current, [id]: next }));
    const message =
      payment.account +
      (next === "matched" ? " marked as matched." : " sent back for review.");
    const entry = addActivity(message);
    if (options.focusAfter) {
      window.setTimeout(() => restoreFocus(id), 0);
    }
    showToast(message, "Undo", () => {
      undoChanges({ [id]: previous }, [entry], "Change undone.");
    });
  }

  function toggleStatus(id) {
    const payment = allPayments.find((item) => item.id === id);
    if (!payment) return;
    setStatus(id, payment.status === "review" ? "matched" : "review", {
      focusAfter: true
    });
  }

  /* ---------- Dialog ---------- */

  function handleOpenDialog(id) {
    setDialogId(id);
  }

  function handleDialogClose() {
    const dialog = dialogRef.current;
    const result = dialog?.returnValue;
    const id = dialogId;
    setDialogId(null);
    if (dialog) dialog.returnValue = "";
    if (result === "match" && id) {
      setStatus(id, "matched", { focusAfter: true });
    }
  }

  function handleDialogBackdrop(event) {
    if (event.target === dialogRef.current) {
      dialogRef.current.close("cancel");
    }
  }

  /* ---------- Selection and export ---------- */

  function csvCell(value) {
    return `"${String(value).replace(/"/g, '""')}"`;
  }

  function exportCsv(rows, filename) {
    if (!rows.length) {
      showToast("Nothing to export in this view.");
      return;
    }
    const header = ["Account", "Reference", "Date", "Amount (USD)", "Status", "Note"];
    const records = rows.map((payment) => [
      payment.account,
      payment.reference,
      payment.date,
      (payment.amount / 100).toFixed(2),
      payment.status === "review" ? "Needs review" : "Matched",
      payment.note || payment.reason || ""
    ]);
    const csv =
      "\ufeff" +
      [header, ...records]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "northwind-ledger-2026-11-03.csv";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    addActivity(
      `Exported ${rows.length} ${rows.length === 1 ? "payment" : "payments"} to CSV.`
    );
    showToast(
      `Exported ${rows.length} ${rows.length === 1 ? "payment" : "payments"} to CSV.`
    );
  }

  function handleExportCsv() {
    exportCsv(visiblePayments, "northwind-ledger-2026-11-03.csv");
  }

  function handleExportClear() {
    exportCsv(
      [...allPayments].sort(comparePayments(sortKey, sortDir)),
      "northwind-ledger-2026-11-03.csv"
    );
  }

  function handleExportSelected() {
    const rows = allPayments
      .filter((payment) => selected.has(payment.id))
      .sort(comparePayments(sortKey, sortDir));
    exportCsv(rows, "northwind-ledger-selected.csv");
  }

  function handleMarkSelected() {
    const chosen = allPayments.filter(
      (payment) => selected.has(payment.id) && payment.status === "review"
    );
    if (!chosen.length) {
      showToast("Select a payment that needs review first.");
      return;
    }

    const previous = {};
    const updates = {};
    chosen.forEach((payment) => {
      previous[payment.id] = payment.status;
      updates[payment.id] = "matched";
    });
    setStatuses((current) => ({ ...current, ...updates }));
    const message = `${chosen.length} ${
      chosen.length === 1 ? "payment marked" : "payments marked"
    } as matched.`;
    const entry = addActivity(message);
    setSelected(new Set());
    showToast(message, "Undo", () => {
      undoChanges(previous, [entry], "Bulk change undone.");
    });
  }

  function handleToggleSelect(id) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSelectAll(checked) {
    setSelected((previous) => {
      const next = new Set(previous);
      visiblePayments.forEach((payment) => {
        if (checked) next.add(payment.id);
        else next.delete(payment.id);
      });
      return next;
    });
  }

  function handleClearSelection() {
    setSelected(new Set());
  }

  /* ---------- Filters, sorting and jumps ---------- */

  function handleQueryChange(value) {
    setQuery(value);
  }

  function handleFilterChange(value) {
    setFilter(value);
  }

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "date" || key === "amount" ? "desc" : "asc");
    }
  }

  function handleClearSearch() {
    setQuery("");
    setFilter("all");
    queryRef.current?.focus();
  }

  function handleReviewAll() {
    if (!reviewPayments.length) return;
    setFilter("review");
    document.getElementById("review")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });
    window.setTimeout(
      () => document.querySelector("#review .review-open")?.focus(),
      reduceMotion ? 0 : 350
    );
  }

  function handleQueueFilter() {
    setFilter("review");
    document.getElementById("ledger")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });
    window.setTimeout(
      () => document.querySelector('.chip[data-filter="review"]')?.focus(),
      reduceMotion ? 0 : 350
    );
  }

  function handleReviewNext() {
    if (nextPayment) setDialogId(nextPayment.id);
  }

  function handleReset() {
    setStatuses(INITIAL_STATUSES);
    setActivity([SEED_ACTIVITY]);
    setFilter("all");
    setQuery("");
    setSortKey("date");
    setSortDir("desc");
    setSelected(new Set());
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* Nothing to clear. */
    }
    showToast("Sample data reset.");
  }

  function handleNotify() {
    showToast("Sample workspace — notifications are not part of this demo.");
  }

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>

      <div className="app">
        <Sidebar
          navOpen={navOpen}
          isMobile={isMobile}
          sidebarRef={sidebarRef}
          reviewCount={reviewPayments.length}
          onReset={handleReset}
          onNavClick={handleNavClick}
        />

        <div
          className="scrim"
          id="scrim"
          hidden={!navOpen}
          onClick={() => closeNav(true)}
        ></div>

        <div className="shell" id="shell" inert={navOpen}>
          <Topbar
            navOpen={navOpen}
            onToggleNav={handleToggleNav}
            query={query}
            onQueryChange={handleQueryChange}
            queryRef={queryRef}
            theme={theme}
            onToggleTheme={handleThemeToggle}
            onNotify={handleNotify}
          />

          <main id="main">
            {inLocalGallery && (
              <a className="back-gallery" href="../index.html">
                <span aria-hidden="true">←</span> All samples
              </a>
            )}

            <ReconHero
              exceptions={reviewPayments.length}
              cleared={clearedCount}
              total={DATA.meta.totalPayments}
              percent={percent}
              nextPayment={nextPayment}
              onReviewAll={handleReviewAll}
              onExportCsv={handleExportCsv}
              onReviewNext={handleReviewNext}
              onExportClear={handleExportClear}
            />

            <Summary
              balance={DATA.meta.balance}
              deltaPercent={DATA.meta.deltaPercent}
              unmatched={reviewPayments.length}
              cleared={clearedCount}
              runwayDays={DATA.meta.runwayDays}
            />

            <div className="split">
              <ChartPanel />
              <ReviewPanel
                reviewPayments={reviewPayments}
                onOpenDialog={handleOpenDialog}
                onQueueFilter={handleQueueFilter}
              />
            </div>

            <LedgerPanel
              allPayments={allPayments}
              visiblePayments={visiblePayments}
              filter={filter}
              query={query}
              sortKey={sortKey}
              sortDir={sortDir}
              selected={selected}
              onFilterChange={handleFilterChange}
              onSort={handleSort}
              onToggleSelect={handleToggleSelect}
              onSelectAll={handleSelectAll}
              onClearSelection={handleClearSelection}
              onMarkSelected={handleMarkSelected}
              onExportSelected={handleExportSelected}
              onClearSearch={handleClearSearch}
              onToggleStatus={toggleStatus}
              selectAllRef={selectAllRef}
            />

            <ActivityPanel activity={activity} />

            <p className="sample">
              Sample project — Northwind Ledger is a fictional company.{" "}
              <span>A portfolio template by JayOd Studios.</span>
            </p>
          </main>
        </div>
      </div>

      <MatchDialog
        dialogRef={dialogRef}
        keepBtnRef={keepBtnRef}
        payment={dialogPayment}
        onClose={handleDialogClose}
        onBackdropClick={handleDialogBackdrop}
      />

      <Toast toast={toast} onAction={handleToastAction} />
    </MotionConfig>
  );
}
