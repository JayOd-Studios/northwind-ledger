"use client";

import {
  BookOpen,
  Inbox,
  Table2,
  History,
  FileDown,
  Settings
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { DATA } from "@/app/src/data.js";

export const NAV_ITEMS = [
  { id: "ledger", label: "Ledger", href: "#ledger", Icon: BookOpen },
  { id: "exceptions", label: "Exceptions", href: "#exceptions", Icon: Inbox, badge: true },
  { id: "payments", label: "Payments", href: "#payments", Icon: Table2 },
  { id: "activity", label: "Activity", href: "#activity", Icon: History },
  { id: "export", label: "Export", href: "#export", Icon: FileDown },
  { id: "settings", label: "Settings", href: "#settings", Icon: Settings }
];

export function AppSidebar({ active, onNavigate, exceptionsCount }) {
  return (
    <Sidebar collapsible="icon" className="ledger-sidebar" aria-label="Ledger navigation">
      <SidebarHeader className="ledger-sidebar-head">
        <a
          className="sidebar-brand"
          href="#ledger"
          onClick={(event) => {
            event.preventDefault();
            onNavigate("ledger");
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            N
          </span>
          <span className="brand-copy">
            <strong>Northwind</strong>
            <small>Ledger · Sample close</small>
          </span>
        </a>
      </SidebarHeader>

      <SidebarContent className="ledger-sidebar-content">
        <SidebarGroup>
          <SidebarGroupLabel className="sidebar-group-label">Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="ledger-menu">
              {NAV_ITEMS.map(({ id, label, href, Icon, badge }) => {
                const isActive = active === id;
                return (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={label}
                      className="ledger-nav-button"
                    >
                      <a
                        href={href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          onNavigate(id);
                        }}
                      >
                        <Icon aria-hidden="true" />
                        <span className="nav-label">{label}</span>
                        {badge ? (
                          <span
                            className={`nav-badge ${exceptionsCount === 0 ? "nav-badge--zero" : ""}`}
                            aria-label={`${exceptionsCount} open ${exceptionsCount === 1 ? "exception" : "exceptions"}`}
                          >
                            {exceptionsCount}
                          </span>
                        ) : null}
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="ledger-sidebar-foot">
        <div className="sidebar-note">
          <p className="sidebar-note-title">
            <span className="status-sample-dot" aria-hidden="true" />
            Sample close
          </p>
          <p>{DATA.meta.closeLabel}</p>
          <p className="mono">Sample data as of {DATA.meta.asOfLabel}</p>
          <p>Decisions stay in this browser.</p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

export function MobileBottomNav({ active, onNavigate, exceptionsCount }) {
  return (
    <nav className="bottom-nav" aria-label="Mobile sections">
      {NAV_ITEMS.map(({ id, label, href, Icon, badge }) => {
        const isActive = active === id;
        return (
          <a
            key={id}
            href={href}
            className={`bottom-nav-item ${isActive ? "is-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(id);
            }}
          >
            <span className="bottom-nav-icon">
              <Icon aria-hidden="true" />
              {badge ? (
                <span
                  className={`bottom-nav-badge ${exceptionsCount === 0 ? "is-zero" : ""}`}
                  aria-hidden="true"
                >
                  {exceptionsCount}
                </span>
              ) : null}
            </span>
            <span>{label}</span>
            {badge ? <span className="sr-only">{exceptionsCount} open</span> : null}
          </a>
        );
      })}
    </nav>
  );
}

export default AppSidebar;
export { SidebarTrigger };
