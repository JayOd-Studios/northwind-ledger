"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { emptyMessage } from "../lib/ledger.js";
import { moneyFor, shortDate } from "../lib/format.js";

const SORT_COLUMNS = [
  { key: "account", label: "Account" },
  { key: "reference", label: "Reference" },
  { key: "date", label: "Date" },
  { key: "amount", label: "Amount", right: true }
];

export default function LedgerPanel({
  allPayments,
  visiblePayments,
  filter,
  query,
  sortKey,
  sortDir,
  selected,
  onFilterChange,
  onSort,
  onToggleSelect,
  onSelectAll,
  onClearSelection,
  onMarkSelected,
  onExportSelected,
  onClearSearch,
  onToggleStatus,
  selectAllRef
}) {
  const reduceMotion = Boolean(useReducedMotion());
  const selectedVisible = visiblePayments.filter((payment) => selected.has(payment.id));
  const selectedReview = allPayments.filter(
    (payment) => selected.has(payment.id) && payment.status === "review"
  );
  const allVisibleSelected =
    visiblePayments.length > 0 && selectedVisible.length === visiblePayments.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        selectedVisible.length > 0 && selectedVisible.length < visiblePayments.length;
    }
  }, [selectAllRef, selectedVisible.length, visiblePayments.length]);

  function ariaSort(key) {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <section className="panel table-panel" id="ledger" aria-labelledby="ledgerTitle">
      <div className="panel-head wrap-head">
        <div>
          <h2 id="ledgerTitle">Ledger</h2>
          <p className="muted tiny">
            <span id="ledgerCount">{allPayments.length}</span> recent payments · sample data
          </p>
        </div>
        <div className="filters" role="group" aria-label="Filter by status">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="chip h-auto focus-visible:ring-0"
            data-filter="all"
            aria-pressed={filter === "all"}
            onClick={() => onFilterChange("all")}
          >
            All <span className="chip-count" id="countAll">{allPayments.length}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="chip h-auto focus-visible:ring-0"
            data-filter="review"
            aria-pressed={filter === "review"}
            onClick={() => onFilterChange("review")}
          >
            Needs review{" "}
            <span className="chip-count" id="countReview">
              {allPayments.filter((payment) => payment.status === "review").length}
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="chip h-auto focus-visible:ring-0"
            data-filter="matched"
            aria-pressed={filter === "matched"}
            onClick={() => onFilterChange("matched")}
          >
            Matched{" "}
            <span className="chip-count" id="countMatched">
              {allPayments.filter((payment) => payment.status === "matched").length}
            </span>
          </Button>
        </div>
      </div>

      <div className="bulk" id="bulkBar" hidden={selected.size === 0}>
        <p><strong id="selectedCount">{selected.size}</strong> selected</p>
        <div className="bulk-actions">
          <Button
            className="text-link h-auto rounded-none focus-visible:ring-0"
            type="button"
            id="markSelected"
            variant="link"
            size="sm"
            onClick={onMarkSelected}
            disabled={selectedReview.length === 0}
          >
            Mark matched
          </Button>
          <Button
            className="text-link h-auto rounded-none focus-visible:ring-0"
            type="button"
            id="exportSelected"
            variant="link"
            size="sm"
            onClick={onExportSelected}
            disabled={selected.size === 0}
          >
            Export selected
          </Button>
          <Button
            className="text-link h-auto rounded-none focus-visible:ring-0"
            type="button"
            id="clearSelection"
            variant="link"
            size="sm"
            onClick={onClearSelection}
          >
            Clear
          </Button>
        </div>
      </div>

      <p className="table-hint tiny muted" id="tableHint">
        Swipe sideways for date, amount and status.
      </p>
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Payments ledger table"
      >
        <table>
          <caption className="sr">
            Payments in the ledger. Sort by a column, filter by status, or open a row’s status to change it.
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <label className="check">
                  <input
                    type="checkbox"
                    id="selectAll"
                    aria-label="Select all visible payments"
                    ref={selectAllRef}
                    checked={allVisibleSelected}
                    disabled={visiblePayments.length === 0}
                    onChange={(event) => onSelectAll(event.target.checked)}
                  />
                </label>
              </th>
              {SORT_COLUMNS.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={column.right ? "right" : undefined}
                  aria-sort={ariaSort(column.key)}
                >
                  <Button
                    className="sort h-auto rounded-none focus-visible:ring-0"
                    type="button"
                    variant="ghost"
                    size="sm"
                    data-sort={column.key}
                    onClick={() => onSort(column.key)}
                  >
                    {column.label} <span className="sort-mark" aria-hidden="true"></span>
                  </Button>
                </th>
              ))}
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody id="ledgerBody">
            {visiblePayments.map((payment, index) => (
              <motion.tr
                key={payment.id}
                data-id={payment.id}
                data-status={payment.status}
                className={selected.has(payment.id) ? "is-selected" : undefined}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index, 8) * 0.03,
                  ease: [0.22, 1, 0.36, 1]
                }}
              >
                <td>
                  <label className="check">
                    <input
                      type="checkbox"
                      data-id={payment.id}
                      aria-label={`Select ${payment.account}`}
                      checked={selected.has(payment.id)}
                      onChange={() => onToggleSelect(payment.id)}
                    />
                  </label>
                </td>
                <td>
                  <span className="avatar small" aria-hidden="true">{payment.initials}</span>
                  {payment.account}
                </td>
                <td className="mono">{payment.reference}</td>
                <td>{shortDate(payment.date)}</td>
                <td className="right mono">{moneyFor(payment.amount)}</td>
                <td>
                  <Button
                    className={`status${payment.status === "review" ? " review" : ""} h-auto focus-visible:ring-0`}
                    type="button"
                    variant="ghost"
                    size="sm"
                    data-id={payment.id}
                    aria-label={
                      payment.account +
                      (payment.status === "review"
                        ? " needs review. Mark as matched."
                        : " is matched. Mark as needing review.")
                    }
                    onClick={() => onToggleStatus(payment.id)}
                  >
                    <span className="dot" aria-hidden="true"></span>
                    {payment.status === "review" ? "Review" : "Matched"}
                  </Button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="empty" id="empty" hidden={visiblePayments.length !== 0}>
        {emptyMessage(query, filter)}{" "}
        <Button
          className="text-link h-auto rounded-none focus-visible:ring-0"
          type="button"
          id="clearSearch"
          variant="link"
          size="sm"
          onClick={onClearSearch}
        >
          Clear the filters
        </Button>
      </p>
      <p className="tiny muted table-foot" id="rowCount" aria-live="polite">
        {visiblePayments.length} of {allPayments.length}{" "}
        {visiblePayments.length === 1 ? "payment" : "payments"}
      </p>
    </section>
  );
}
