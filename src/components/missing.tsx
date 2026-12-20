import { Link } from "@tanstack/react-router";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { getMessages } from "../lib/i18n";

export function MissingPage({ locale = "en" }: { locale?: SiteLocale }) {
  const m = getMessages(locale);
  return (
    <main className="ar-container ar-page">
      <div className="ar-card" style={{ maxWidth: 640, margin: "40px auto" }}>
        <span className="ar-badge" style={{ marginBottom: 16 }}>AR</span>
        <h1 style={{ fontSize: 32, marginBottom: 10 }}>{m.missingTitle}</h1>
        <p style={{ color: "var(--ar-muted)", marginBottom: 22 }}>{m.missingDesc}</p>
        <Link to="/" className="ar-btn ar-btn-primary">{m.missingBack}</Link>
      </div>
    </main>
  );
}
