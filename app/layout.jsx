import Script from "next/script";
import "./src/styles.css";

export const metadata = {
  title: "Northwind Ledger — sample reconciliation workspace",
  description:
    "A sample fintech dashboard: reconcile payments, clear exceptions and export the ledger. Fictional product, built as a portfolio template by JayOd Studios.",
  alternates: {
    canonical: "https://jayod-studios.github.io/northwind-ledger/"
  },
  openGraph: {
    type: "website",
    siteName: "Northwind Ledger",
    title: "Northwind Ledger — sample reconciliation workspace",
    description:
      "A sample fintech dashboard: reconcile payments, clear exceptions and export the ledger.",
    url: "https://jayod-studios.github.io/northwind-ledger/"
  },
  twitter: {
    card: "summary"
  }
};

export const viewport = {
  themeColor: "#0c121c"
};

const themeBoot = `(function () {
  var theme = null;
  try {
    theme = window.localStorage.getItem("northwind-theme");
  } catch (error) {
    theme = null;
  }
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  document.documentElement.setAttribute("data-theme", theme);
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <Script id="northwind-theme" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        {children}
        <noscript>
          <p className="empty">
            This sample draws its ledger with JavaScript. Enable it to use the table.
          </p>
        </noscript>
      </body>
    </html>
  );
}
