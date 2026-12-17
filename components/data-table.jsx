"use client";

import { useDeferredValue, useEffect, useMemo, useState, useTransition } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable
} from "@tanstack/react-table";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  Eye,
  Link2,
  Search,
  TriangleAlert
} from "lucide-react";
import * as Tabs from "@animate-ui/react/primitives/radix-ui/tabs";
import {
  Root as RadioGroupRoot,
  Item as RadioGroupItem,
  Indicator as RadioGroupIndicator
} from "@animate-ui/react/primitives/radix-ui/radio-group";

import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import LedgerDialog from "@/components/ledger/LedgerDialog";
import StatusBadge from "@/components/ledger/StatusBadge";
import {
  integer,
  longDate,
  moneyFor,
  shortDate,
  statusLabel
} from "@/app/src/lib/format.js";
import { emptyMessage, paymentSearchText } from "@/app/src/lib/ledger.js";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "matched", label: "Matched" },
  { value: "review", label: "Needs review" },
  { value: "duplicate", label: "Duplicate" }
];

const STATUS_OPTIONS = [
  { value: "matched", label: "Matched", description: "Cleared for this close." },
  { value: "review", label: "Needs review", description: "Reopen as an exception in the queue." },
  { value: "duplicate", label: "Duplicate", description: "Record as a duplicate; counts as cleared for this close." }
];

function SortHeader({ column, label, align = "left" }) {
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <button
      type="button"
      className={`sort-button ${align === "right" ? "is-right" : ""}`}
      onClick={column.getToggleSortingHandler()}
      aria-label={`Sort by ${label}${sorted ? `, currently ${sorted === "asc" ? "ascending" : "descending"}` : ""}`}
    >
      <span>{label}</span>
      <Icon aria-hidden="true" className={sorted ? "is-sorted" : ""} />
    </button>
  );
}

function TableSkeleton() {
  return (
    <div className="table-skeleton" role="status" aria-live="polite" aria-label="Loading payments table">
      <div className="skeleton-row skeleton-row--head">
        <Skeleton className="h-3 w-4" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="ml-auto h-3 w-20" />
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-3 w-10" />
      </div>
      {[0, 1, 2, 3, 4].map((index) => (
        <div className="skeleton-row" key={index}>
          <Skeleton className="h-4 w-4" />
          <div className="skeleton-stack">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-2.5 w-20" />
          </div>
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="ml-auto h-3.5 w-24" />
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-7 w-12" />
        </div>
      ))}
      <span className="sr-only">Loading payments…</span>
    </div>
  );
}

export default function DataTable({ state, onOpenPayment, onSetStatuses }) {
  const reduce = useReducedMotion();
  const [sorting, setSorting] = useState([{ id: "date", desc: true }]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [rowSelection, setRowSelection] = useState({});
  const [bulkStatus, setBulkStatus] = useState("matched");
  const [statusEdit, setStatusEdit] = useState(null);
  const [statusValue, setStatusValue] = useState("matched");
  const [duplicateConfirm, setDuplicateConfirm] = useState(null);
  const [isPending, startTransition] = useTransition();

  const { payments, byId, pairOpen } = state;

  const columns = useMemo(
    () => [
      {
        id: "select",
        enableSorting: false,
        enableGlobalFilter: false,
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all filtered payments"
            className="ledger-checkbox"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label={`Select ${row.original.account} ${row.original.reference}`}
            className="ledger-checkbox"
            onClick={(event) => event.stopPropagation()}
          />
        )
      },
      {
        id: "account",
        accessorKey: "account",
        header: ({ column }) => <SortHeader column={column} label="Payer" />,
        cell: ({ row }) => {
          const payment = row.original;
          const pairRow = pairOpen && (payment.id === "inv-2026" || payment.id === "inv-2024");
          const other = payment.duplicateOf ? byId[payment.duplicateOf] : null;
          return (
            <div className="payer-cell">
              <span className="payer-name">{payment.account}</span>
              <span className="mobile-meta mono">
                {payment.reference} · {shortDate(payment.date)}
              </span>
              {pairRow ? (
                <span className="pair-badge pair-badge--row">
                  <TriangleAlert aria-hidden="true" />
                  Duplicate pair · {other?.reference || "linked invoice"}
                </span>
              ) : null}
              <span className="mobile-view-hint">Open details</span>
            </div>
          );
        }
      },
      {
        id: "reference",
        accessorKey: "reference",
        header: ({ column }) => <SortHeader column={column} label="Invoice" />,
        cell: ({ row }) => <span className="mono invoice-code">{row.original.reference}</span>
      },
      {
        id: "date",
        accessorKey: "date",
        header: ({ column }) => <SortHeader column={column} label="Date" />,
        cell: ({ row }) => <span className="mono date-cell">{longDate(row.original.date)}</span>
      },
      {
        id: "amount",
        accessorKey: "amount",
        header: ({ column }) => <SortHeader column={column} label="Amount" align="right" />,
        cell: ({ row }) => <span className="mono amount-cell">{moneyFor(row.original.amount)}</span>
      },
      {
        id: "status",
        accessorKey: "status",
        enableSorting: false,
        enableGlobalFilter: false,
        filterFn: (row, id, value) => row.getValue(id) === value,
        header: "Status",
        cell: ({ row }) => {
          const payment = row.original;
          return (
            <button
              type="button"
              className="status-cell-button"
              onClick={(event) => {
                event.stopPropagation();
                setStatusEdit({ id: payment.id, previous: payment.status });
                setStatusValue(payment.status);
              }}
              aria-label={`Change status for ${payment.reference}. Current status: ${statusLabel(payment.status)}`}
            >
              <motion.span
                key={payment.status}
                className="status-motion"
                initial={reduce ? false : { opacity: 0.35, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <StatusBadge status={payment.status} />
              </motion.span>
              <ChevronDown aria-hidden="true" className="status-chevron" />
            </button>
          );
        }
      },
      {
        id: "actions",
        enableSorting: false,
        enableGlobalFilter: false,
        header: "Actions",
        cell: ({ row }) => (
          <button
            type="button"
            className="view-button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenPayment(row.original.id);
            }}
            aria-label={`View details for ${row.original.reference}`}
          >
            <Eye aria-hidden="true" />
            <span>View</span>
          </button>
        )
      }
    ],
    [byId, onOpenPayment, pairOpen, reduce]
  );

  const columnFilters = statusFilter === "all" ? [] : [{ id: "status", value: statusFilter }];

  const table = useReactTable({
    data: payments,
    columns,
    getRowId: (row) => row.id,
    state: {
      sorting,
      columnFilters,
      globalFilter: deferredQuery,
      rowSelection
    },
    onSortingChange: (updater) => {
      startTransition(() => setSorting(updater));
    },
    onRowSelectionChange: setRowSelection,
    globalFilterFn: (row, _columnId, filterValue) =>
      paymentSearchText(row.original, byId, pairOpen).includes(String(filterValue).trim().toLowerCase()),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableRowSelection: true,
    /* The sample ledger shows all rows at once. TanStack's automatic page-index
     * reset runs even without pagination and can queue a state update on every
     * row-model pass, so it is disabled. */
    autoResetAll: false,
    autoResetPageIndex: false,
    autoResetExpanded: false
  });

  const rows = table.getRowModel().rows;
  const selectedRows = table.getSelectedRowModel().rows;
  const selectedIds = selectedRows.map((row) => row.original.id);
  const totalRows = payments.length;

  useEffect(() => {
    setRowSelection({});
  }, [deferredQuery, statusFilter]);

  const changeFilter = (next) => {
    startTransition(() => {
      setStatusFilter(next);
      setRowSelection({});
    });
  };

  const clearFilters = () => {
    startTransition(() => {
      setStatusFilter("all");
      setQuery("");
      setRowSelection({});
    });
  };

  const applyStatusChange = () => {
    if (!statusEdit) return;
    const payment = byId[statusEdit.id];
    if (!payment) {
      setStatusEdit(null);
      return;
    }
    const next = statusValue;
    setStatusEdit(null);
    if (next === payment.status) return;
    if (next === "duplicate") {
      setDuplicateConfirm({
        ids: [payment.id],
        title: `Mark ${payment.reference} as duplicate?`,
        description: `${payment.account} · ${moneyFor(payment.amount)}. Duplicate decisions need confirmation. Marked duplicates count as cleared for this close and can be undone from the activity log.`,
        refs: [payment.reference]
      });
      return;
    }
    onSetStatuses([payment.id], next);
  };

  const applyBulkStatus = () => {
    if (!selectedIds.length) return;
    if (bulkStatus === "duplicate") {
      const refs = selectedRows.map((row) => row.original.reference);
      setDuplicateConfirm({
        ids: selectedIds,
        title: `Mark ${selectedIds.length} ${selectedIds.length === 1 ? "payment" : "payments"} as duplicate?`,
        description: `Duplicate decisions need confirmation. Marked duplicates count as cleared for this close and can be undone from the activity log.`,
        refs
      });
      return;
    }
    onSetStatuses(selectedIds, bulkStatus);
    table.resetRowSelection();
  };

  const confirmDuplicate = () => {
    if (!duplicateConfirm) return;
    onSetStatuses(duplicateConfirm.ids, "duplicate");
    table.resetRowSelection();
    setDuplicateConfirm(null);
  };

  const handleRowClick = (event, payment) => {
    if (event.target.closest("button, input, a, [role='checkbox'], [data-no-row-click]")) return;
    onOpenPayment(payment.id);
  };

  const handleRowKeyDown = (event, payment) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpenPayment(payment.id);
    }
  };

  const statusPayment = statusEdit ? byId[statusEdit.id] : null;
  const filtered = rows.length;
  const hasActiveFilter = Boolean(query.trim()) || statusFilter !== "all";

  /* Rows fade in on sort/filter changes without Motion layout projection on
   * <tr> elements, which fights table layout in browsers. */
  const renderRow = (row) => {
    const payment = row.original;
    return (
      <motion.tr
        key={row.id}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduce ? undefined : { opacity: 0 }}
        transition={{ duration: 0.18 }}
        className={`payment-row ${payment.status === "review" ? "is-review" : ""}`}
        data-state={row.getIsSelected() ? "selected" : undefined}
        tabIndex={0}
        aria-label={`${payment.account}, ${payment.reference}, ${longDate(payment.date)}, ${moneyFor(
          payment.amount
        )}, ${statusLabel(payment.status)}. Press Enter to open details.`}
        onClick={(event) => handleRowClick(event, payment)}
        onKeyDown={(event) => handleRowKeyDown(event, payment)}
      >
        {row.getVisibleCells().map((cell) => (
          <td
            key={cell.id}
            className={`col-${cell.column.id} ${cell.column.id === "amount" ? "is-right" : ""}`}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        ))}
      </motion.tr>
    );
  };

  return (
    <section className="panel table-panel" id="payments" aria-labelledby="paymentsTitle">
      <div className="panel-head table-panel-head">
        <div>
          <p className="eyebrow">Payments</p>
          <h2 id="paymentsTitle" className="section-title">
            Sample ledger
          </h2>
          <p className="panel-sub">
            Nine recent sample payments from the 1,207-payment close. Sort by date or amount, filter by status,
            select rows for a bulk status change, or open a row for the full trail.
          </p>
        </div>
        <p className="table-scope mono">
          Sample rows · 9 shown of {integer.format(state.total)} in the close
        </p>
      </div>

      <div className="table-toolbar">
        <div className="table-search" role="search">
          <Search aria-hidden="true" />
          <input
            type="search"
            className="table-search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search payer or invoice…"
            aria-label="Search payments by payer or invoice"
          />
        </div>

        <Tabs.Root value={statusFilter} onValueChange={changeFilter} className="ledger-tabs table-tabs">
          <Tabs.List className="tabs-list" aria-label="Filter payments by status">
            {FILTERS.map((filter) => (
              <Tabs.Trigger key={filter.value} value={filter.value} className="tab-trigger" aria-controls={undefined}>
                {filter.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>

        {hasActiveFilter ? (
          <button type="button" className="text-link clear-filters" onClick={clearFilters}>
            Clear search and filters
          </button>
        ) : null}
      </div>

      {selectedRows.length > 0 ? (
        <div className="bulk-bar" role="region" aria-label="Bulk status change">
          <span className="bulk-count">
            <strong className="mono">{selectedRows.length}</strong>{" "}
            {selectedRows.length === 1 ? "payment" : "payments"} selected
          </span>
          <div className="bulk-controls">
            <Select value={bulkStatus} onValueChange={setBulkStatus}>
              <SelectTrigger className="ledger-select" aria-label="Bulk status">
                <SelectValue placeholder="Set status…" />
              </SelectTrigger>
              <SelectContent className="ledger-select-content">
                <SelectItem value="matched">Matched</SelectItem>
                <SelectItem value="review">Needs review</SelectItem>
                <SelectItem value="duplicate">Duplicate</SelectItem>
              </SelectContent>
            </Select>
            <Button type="button" className="ledger-btn ledger-btn--primary ledger-btn--sm" onClick={applyBulkStatus}>
              Apply to {selectedRows.length} selected
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="ledger-btn ledger-btn--ghost ledger-btn--sm"
              onClick={() => table.resetRowSelection()}
            >
              Clear selection
            </Button>
          </div>
        </div>
      ) : null}

      {isPending ? (
        <TableSkeleton />
      ) : (
        <div className="table-scroll" role="region" aria-label="Payments table" tabIndex={-1}>
          <table className="payments-table">
            <caption className="sr-only">
              Sample payments ledger. Columns: selection, Payer, Invoice, Date, Amount, Status, Actions. Activate a
              status cell to change status; activate a row or View to open payment details.
            </caption>
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const columnId = header.column.id;
                    const sortable = header.column.getCanSort();
                    const sorted = header.column.getIsSorted();
                    const ariaSort = sortable
                      ? sorted === "asc"
                        ? "ascending"
                        : sorted === "desc"
                          ? "descending"
                          : "none"
                      : undefined;
                    return (
                      <th
                        key={header.id}
                        scope="col"
                        className={`col-${columnId} ${columnId === "amount" ? "is-right" : ""}`}
                        aria-sort={ariaSort}
                      >
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              <AnimatePresence initial={false}>{rows.map(renderRow)}</AnimatePresence>
              {rows.length === 0 ? (
                <tr className="empty-row">
                  <td colSpan={7}>
                    <div className="table-empty">
                      <p className="table-empty-title">{emptyMessage(query, statusFilter)}</p>
                      <p className="table-empty-copy">
                        {hasActiveFilter
                          ? "Adjust the search or status filter to see more sample payments."
                          : "No sample payments to show."}
                      </p>
                      {hasActiveFilter ? (
                        <Button type="button" variant="outline" className="ledger-btn" onClick={clearFilters}>
                          Clear search and filters
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}

      <div className="table-foot">
        <p className="table-count mono" aria-live="polite">
          {filtered} of {totalRows} payments
        </p>
        <p className="table-foot-note">
          Sticky header · hairline row rules · amount and status stay visible on phones.
        </p>
      </div>

      <LedgerDialog
        open={Boolean(statusPayment)}
        onOpenChange={(open) => {
          if (!open) setStatusEdit(null);
        }}
        title={statusPayment ? `Change status · ${statusPayment.reference}` : "Change status"}
        description={
          statusPayment
            ? `${statusPayment.account} · ${moneyFor(statusPayment.amount)}. Status changes are logged, persisted in this browser and can be undone.`
            : ""
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className="ledger-btn"
              onClick={() => setStatusEdit(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className={`ledger-btn ${statusValue === "duplicate" ? "ledger-btn--duplicate" : "ledger-btn--primary"}`}
              onClick={applyStatusChange}
              disabled={!statusPayment || statusValue === statusPayment.status}
            >
              Apply status
            </Button>
          </>
        }
      >
        {statusPayment ? (
          <>
            <div className="status-current">
              <span className="micro-label">Current status</span>
              <StatusBadge status={statusPayment.status} />
            </div>
            <RadioGroupRoot
              value={statusValue}
              onValueChange={setStatusValue}
              className="radio-group"
              aria-label="Payment status"
            >
              {STATUS_OPTIONS.map((option) => (
                <label className="radio-row" key={option.value} data-checked={statusValue === option.value}>
                  <RadioGroupItem value={option.value} className="ui-radio">
                    <RadioGroupIndicator className="ui-radio-indicator" />
                  </RadioGroupItem>
                  <span className="radio-copy">
                    <strong>{option.label}</strong>
                    <small>{option.description}</small>
                  </span>
                </label>
              ))}
            </RadioGroupRoot>
            {statusPayment.status === "review" ? (
              <p className="dialog-note">
                Changing a payment out of Needs review clears it from the queue, updates the match rate and counts it
                as cleared for the close.
              </p>
            ) : null}
            {statusValue === "duplicate" && statusPayment.status !== "duplicate" ? (
              <p className="dialog-note dialog-note--warn">
                Duplicate status needs a confirmation step. You will be asked to confirm before the change is saved.
              </p>
            ) : null}
          </>
        ) : null}
      </LedgerDialog>

      <LedgerDialog
        open={Boolean(duplicateConfirm)}
        onOpenChange={(open) => {
          if (!open) setDuplicateConfirm(null);
        }}
        title={duplicateConfirm?.title || "Mark duplicate?"}
        description={duplicateConfirm?.description || ""}
        size="sm"
        tone="duplicate"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className="ledger-btn"
              onClick={() => setDuplicateConfirm(null)}
            >
              Cancel
            </Button>
            <Button type="button" className="ledger-btn ledger-btn--duplicate" onClick={confirmDuplicate}>
              <Link2 aria-hidden="true" />
              Mark duplicate
            </Button>
          </>
        }
      >
        {duplicateConfirm ? (
          <div className="confirm-refs">
            <span className="micro-label">Reference{duplicateConfirm.refs.length > 1 ? "s" : ""}</span>
            <p className="mono">{duplicateConfirm.refs.join(" · ")}</p>
          </div>
        ) : null}
      </LedgerDialog>
    </section>
  );
}
