import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useMatches,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { MissingPage } from "../components/missing";
import { getMessages, seedMessages } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import {
  LOCALE_DESCRIPTORS,
  localizePath,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";
import { initTelemetry } from "../lib/telemetry";
import type { RouterContext } from "../router";
import "../styles/site.css";

const FeedbackModal = lazy(() => import("../components/feedback"));

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#2e1a47" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
    ],
  }),
  notFoundComponent: () => <MissingPage />,
  component: RootLayout,
});

function RootLayout() {
  const matches = useMatches();
  const lastWithLocale = [...matches]
    .reverse()
    .find((x) => (x.loaderData as { locale?: SiteLocale } | undefined)?.locale);
  const loaderData =
    (lastWithLocale?.loaderData as { locale?: SiteLocale; messages?: Messages } | undefined) ?? {};
  const locale: SiteLocale = loaderData.locale ?? "en";
  const m = seedMessages(locale, loaderData.messages) ?? getMessages(locale);

  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    initTelemetry();
  }, []);

  function switchLocale(next: SiteLocale) {
    if (typeof window === "undefined") return;
    const bare = stripLocalePrefix(window.location.pathname);
    window.location.href = `${localizePath(bare, next)}${window.location.search}`;
  }

  return (
    <html lang={LOCALE_DESCRIPTORS[locale].htmlLang}>
      <head>
        <HeadContent />
      </head>
      <body>
        <header className="ar-header">
          <div className="ar-header-inner">
            <Link to="/" className="ar-brand">
              <span className="ar-badge" aria-hidden="true">AR</span>
              <span>AssetRuff</span>
            </Link>

            <nav className="ar-nav" aria-label="Primary">
              <Link to="/">{m.navDirectory}</Link>
              <Link to="/$" params={{ _splat: "compare" }}>{m.navCompare}</Link>
              <Link to="/$" params={{ _splat: "budget" }}>{m.navBudget}</Link>
              <Link to="/$" params={{ _splat: "guides" }}>{m.navGuides}</Link>
              <Link to="/$" params={{ _splat: "submit" }}>{m.navSubmit}</Link>
              <Link to="/$" params={{ _splat: "account" }}>{m.navAccount}</Link>
            </nav>

            <div className="ar-header-actions">
              <select
                aria-label="Language"
                className="ar-lang-select"
                value={locale}
                onChange={(e) => switchLocale(e.target.value as SiteLocale)}
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc} value={loc}>{LOCALE_DESCRIPTORS[loc].nativeLabel}</option>
                ))}
              </select>
              <Link
                to="/$"
                params={{ _splat: "pricing" }}
                className="ar-btn ar-btn-primary ar-btn-sm ar-btn-hide-mob"
              >
                {m.ctaWorkbook}
              </Link>
            </div>
          </div>
        </header>

        <Outlet />

        <footer className="ar-footer">
          <div className="ar-container">
            <div className="ar-footer-top">
              <div style={{ maxWidth: 460 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span className="ar-badge" style={{ width: 24, height: 24, fontSize: 10 }}>AR</span>
                  <strong style={{ color: "var(--ar-ink)" }}>AssetRuff</strong>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--ar-subtle)" }}>{m.footerDisclaimer}</p>
              </div>
              <div className="ar-footer-links">
                <Link to="/$" params={{ _splat: "pricing" }}>{m.navPricing}</Link>
                <Link to="/$" params={{ _splat: "privacy" }}>{m.footerPrivacy}</Link>
                <Link to="/$" params={{ _splat: "terms" }}>{m.footerTerms}</Link>
                <Link to="/$" params={{ _splat: "refund" }}>{m.footerRefund}</Link>
                <Link to="/$" params={{ _splat: "media-credits" }}>{m.footerCredits}</Link>
                <button
                  type="button"
                  style={{ background: "none", border: 0, color: "var(--ar-accent)", cursor: "pointer", padding: 0, fontSize: 13, fontWeight: 600 }}
                  onClick={() => setFeedbackOpen(true)}
                >
                  {m.feedbackTrigger}
                </button>
              </div>
            </div>
            <div className="ar-footer-locales">
              {SUPPORTED_LOCALES.map((loc) => (
                <a key={loc} href={localizePath("/", loc)}>{LOCALE_DESCRIPTORS[loc].nativeLabel}</a>
              ))}
            </div>
          </div>
        </footer>

        {feedbackOpen && (
          <Suspense fallback={null}>
            <FeedbackModal locale={locale} onClose={() => setFeedbackOpen(false)} />
          </Suspense>
        )}
        <Scripts />
      </body>
    </html>
  );
}
