import "./src/styles.css";

export const metadata = {
  title: "Northwind Ledger — sample reconciliation workspace",
  description:
    "A quiet, light-only sample finance workspace: reconcile payments, decide exceptions and export the ledger for Friday's close. Fictional company, built as a portfolio template by JayOd Studios.",
  alternates: {
    canonical: "https://jayod-studios.github.io/northwind-ledger/"
  },
  openGraph: {
    type: "website",
    siteName: "Northwind Ledger",
    title: "Northwind Ledger — sample reconciliation workspace",
    description:
      "A quiet sample reconciliation workspace: clear exceptions and export the ledger for Friday's close. Fictional company.",
    url: "https://jayod-studios.github.io/northwind-ledger/"
  },
  twitter: {
    card: "summary"
  }
};

export const viewport = {
  themeColor: "#f3f0e9",
  colorScheme: "light"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <noscript>
          <p className="noscript-note">
            JavaScript is off. This shows the sample close as of 3 Nov 2026 09:41. Decisions, undo and CSV export
            need JavaScript.
          </p>
        </noscript>
      </body>
    </html>
  );
}
