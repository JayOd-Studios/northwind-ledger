"use client";

import { Search } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { DATA } from "@/app/src/data.js";

export default function SiteHeader({ onOpenCommand }) {
  return (
    <header className="ledger-topbar">
      <div className="topbar-left">
        <SidebarTrigger className="sidebar-toggle" aria-label="Collapse or expand sidebar" />
        <span className="topbar-brand">Northwind Ledger</span>
        <span className="topbar-close mono">
          Sample close <span aria-hidden="true">·</span> {DATA.meta.closeShort}
        </span>
      </div>
      <div className="topbar-right">
        <span className="topbar-asof mono">As of {DATA.meta.asOfLabel}</span>
        <button
          type="button"
          className="command-trigger"
          onClick={onOpenCommand}
          aria-keyshortcuts="Meta+K Control+K"
        >
          <Search aria-hidden="true" />
          <span className="command-trigger-label">Jump to…</span>
          <kbd>⌘K</kbd>
          <span className="sr-only"> — open command palette: jump to invoice, clear exception, export</span>
        </button>
      </div>
    </header>
  );
}
