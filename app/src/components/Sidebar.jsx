import { Button } from "@/components/ui/button";

export default function Sidebar({
  navOpen,
  isMobile,
  sidebarRef,
  reviewCount,
  onReset,
  onNavClick
}) {
  return (
    <aside
      className="sidebar"
      id="sidebar"
      aria-label="Workspace"
      ref={sidebarRef}
      inert={isMobile && !navOpen}
    >
      <a className="brand" href="#main">
        <span className="mark" aria-hidden="true">N</span>
        <span className="brand-type">Northwind<small>Ledger</small></span>
      </a>

      <nav aria-label="Workspace sections">
        <a href="#main" onClick={onNavClick}>Overview</a>
        <a href="#review" onClick={onNavClick}>
          Exceptions <span className="nav-count" id="navReviewCount">{reviewCount}</span>
        </a>
        <a href="#ledger" onClick={onNavClick}>Ledger</a>
        <a href="#activity" onClick={onNavClick}>Activity</a>
      </nav>

      <div className="sidebar-foot">
        <div className="sample-card">
          <p className="sample-card-title">Sample workspace</p>
          <p className="tiny muted">Fictional payments. Decisions stay in this browser.</p>
          <Button
            className="btn ghost wide focus-visible:ring-0"
            type="button"
            id="resetData"
            variant="ghost"
            onClick={onReset}
          >
            Reset sample data
          </Button>
        </div>
      </div>
    </aside>
  );
}
