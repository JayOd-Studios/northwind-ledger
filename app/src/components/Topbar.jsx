import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Topbar({
  navOpen,
  onToggleNav,
  query,
  onQueryChange,
  queryRef,
  theme,
  onToggleTheme,
  onNotify
}) {
  return (
    <header className="topbar">
      <Button
        className="icon-btn menu focus-visible:ring-0"
        id="menuBtn"
        type="button"
        variant="ghost"
        size="icon"
        aria-expanded={navOpen}
        aria-controls="sidebar"
        onClick={onToggleNav}
      >
        <span className="bars" aria-hidden="true"></span>
        <span className="sr" id="menuLabel">
          {navOpen ? "Close navigation" : "Open navigation"}
        </span>
      </Button>

      <p className="crumbs">
        Workspace <span aria-hidden="true">/</span> <strong>Ledger</strong>{" "}
        <span className="badge">Sample</span>
      </p>

      <label className="search">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="9" cy="9" r="5.4" />
          <path d="m13 13 4 4" />
        </svg>
        <Input
          ref={queryRef}
          id="q"
          type="search"
          placeholder="Search accounts, references, amounts"
          aria-label="Search the ledger"
          autoComplete="off"
          className="h-auto rounded-none shadow-none focus-visible:ring-0"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <kbd aria-hidden="true">/</kbd>
      </label>

      <Button
        className="icon-btn theme-toggle focus-visible:ring-0"
        id="themeToggle"
        type="button"
        variant="ghost"
        size="icon"
        onClick={onToggleTheme}
      >
        <svg className="theme-icon sun" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.1" />
          <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6" />
        </svg>
        <svg className="theme-icon moon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11Z" />
        </svg>
        <span className="sr" id="themeLabel">
          {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        </span>
      </Button>

      <Button
        className="icon-btn focus-visible:ring-0"
        id="notifyBtn"
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Notifications (sample)"
        onClick={onNotify}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M6 8a4 4 0 0 1 8 0c0 4 1.5 5 1.5 5h-11S6 12 6 8ZM8.4 16a1.8 1.8 0 0 0 3.2 0" />
        </svg>
        <span className="dot" aria-hidden="true"></span>
      </Button>

      <span className="avatar" aria-hidden="true">JO</span>
      <span className="sr">Signed in as Jay Okafor</span>
    </header>
  );
}
