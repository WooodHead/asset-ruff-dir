import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { commercialItems, ossItems } from "../lib/catalog";
import { fmt, getMessages } from "../lib/i18n";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { trackEvent } from "../lib/telemetry";

export const useAssetRuffAccount = createWindseedAccountHook("asset-ruff-dir", "https://assetruff.windseed.app");

export function PricingView({ locale }: { locale: SiteLocale }) {
  const m = getMessages(locale);
  const { account, startCheckout, startGoogleSignIn } = useAssetRuffAccount();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    trackEvent("pricing_view", "workbook");
  }, []);

  async function buy(plan: "pro" | "featured") {
    setErr(null);
    setBusy(plan);
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    setBusy(null);
    if (!res.ok) setErr(res.error ?? "Unable to start checkout.");
  }

  return (
    <main className="ar-container ar-page">
      <div className="ar-page-head">
        <h1>{m.pricingTitle}</h1>
        <p>{m.pricingSub}</p>
      </div>

      <div className="ar-grid-2" style={{ maxWidth: 880 }}>
        <div className="ar-card" style={{ borderTop: "3px solid var(--ar-accent)" }}>
          <div className="ar-tier-cap">ONE-TIME DOWNLOAD</div>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>{m.proCardTitle}</h2>
          <div style={{ fontSize: 38, fontWeight: 700, fontFamily: "var(--ar-font-display)", marginBottom: 4 }}>
            {m.proCardPrice}
          </div>
          <p style={{ fontSize: 13, color: "var(--ar-subtle)", marginTop: 0 }}>{m.proCardNote}</p>
          <ul style={{ paddingLeft: 18, color: "var(--ar-muted)", fontSize: 14, marginBottom: 20 }}>
            <li>{commercialItems.length} verified 2026 USD commercial rate cards</li>
            <li>{ossItems.length} active open-source DAM &amp; media repos</li>
            <li>5 Excel sheets with live storage GB &amp; seat formulas</li>
            <li>100 GB to 5 TB jump model + RFP scoring rubric</li>
          </ul>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {account.active ? (
              <Link to="/$" params={{ _splat: "export" }} className="ar-btn ar-btn-primary">
                {m.exportDownloadFull}
              </Link>
            ) : (
              <button type="button" className="ar-btn ar-btn-primary" disabled={busy !== null} onClick={() => buy("pro")}>
                {busy === "pro" ? "Opening checkout..." : m.proCardBuy}
              </button>
            )}
            <a
              href="/api/export/sample"
              className="ar-btn ar-btn-outline"
              onClick={() => trackEvent("sample_download", "pricing")}
            >
              {m.proCardSample}
            </a>
          </div>
        </div>

        <div className="ar-card" style={{ borderTop: "3px solid var(--ar-plum)" }}>
          <div className="ar-tier-cap">FOR SOFTWARE VENDORS</div>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>{m.featuredCardTitle}</h2>
          <div style={{ fontSize: 38, fontWeight: 700, fontFamily: "var(--ar-font-display)", marginBottom: 4 }}>
            {m.featuredCardPrice}
          </div>
          <p style={{ fontSize: 13, color: "var(--ar-subtle)", marginTop: 0 }}>{m.featuredCardNote}</p>
          <ul style={{ paddingLeft: 18, color: "var(--ar-muted)", fontSize: 14, marginBottom: 20 }}>
            <li>Priority manual pricing audit &amp; tier verification</li>
            <li>Featured placement across matching DAM categories</li>
            <li>Custom offer note &amp; verified pricing badge</li>
            <li>Guest checkout with instant receipt</li>
          </ul>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button type="button" className="ar-btn ar-btn-dark" disabled={busy !== null} onClick={() => buy("featured")}>
              {busy === "featured" ? "Opening checkout..." : m.featuredCardBuy}
            </button>
            <Link to="/$" params={{ _splat: "submit" }} className="ar-btn ar-btn-outline">
              {m.railVendorBtn}
            </Link>
          </div>
        </div>
      </div>

      {err && <p style={{ color: "var(--ar-warn)", marginTop: 14, fontWeight: 600 }}>{err}</p>}

      <p style={{ fontSize: 13, color: "var(--ar-subtle)", marginTop: 22 }}>
        {m.guestCheckoutNote}{" "}
        {!account.loggedIn && (
          <button
            type="button"
            style={{ background: "none", border: 0, color: "var(--ar-accent)", fontWeight: 600, cursor: "pointer", padding: 0, textDecoration: "underline" }}
            onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/account", locale)}`)}
          >
            {m.restoreGoogle}
          </button>
        )}
      </p>
    </main>
  );
}

export function ExportView({ locale }: { locale: SiteLocale }) {
  const m = getMessages(locale);
  const { account, startGoogleSignIn } = useAssetRuffAccount();
  return (
    <main className="ar-container ar-page">
      <div className="ar-page-head">
        <h1>{m.exportTitle}</h1>
        <p>{m.exportSub}</p>
      </div>
      <div className="ar-card" style={{ maxWidth: 680 }}>
        {account.active ? (
          <>
            <p style={{ color: "var(--ar-accent)", fontWeight: 600 }}>{m.exportUnlocked}</p>
            <a href="/api/export/workbook" className="ar-btn ar-btn-primary" onClick={() => trackEvent("export_download", "full")}>
              {m.exportDownloadFull}
            </a>
          </>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <a href="/api/export/sample" className="ar-btn ar-btn-outline" onClick={() => trackEvent("sample_download", "export")}>
              {m.proCardSample}
            </a>
            <Link to="/$" params={{ _splat: "pricing" }} className="ar-btn ar-btn-primary">
              {m.proCardBuy}
            </Link>
            {!account.loggedIn && (
              <button
                type="button"
                className="ar-btn ar-btn-outline"
                onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/export", locale)}`)}
              >
                {m.restoreGoogle}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export function SubmitView({ locale }: { locale: SiteLocale }) {
  const m = getMessages(locale);
  const { account, startGoogleSignIn, startCheckout } = useAssetRuffAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("dam-library");
  const [summary, setSummary] = useState("");
  const [offer, setOffer] = useState("");
  const [tier, setTier] = useState<"standard" | "featured">("standard");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, website, topic, summary, offer, tier }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; status?: string; error?: string };
      if (!res.ok || !data.ok) {
        setErr(data.error ?? "Submission failed.");
      } else {
        trackEvent("vendor_submitted", tier);
        setMsg(fmt(m.submitSuccess, { status: data.status ?? "pending" }));
        if (tier === "featured" && data.id) {
          await startCheckout("featured", data.id);
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="ar-container ar-page">
      <div className="ar-page-head">
        <h1>{m.submitTitle}</h1>
        <p>{m.submitSub}</p>
      </div>
      <div className="ar-card" style={{ maxWidth: 640 }}>
        {!account.loggedIn ? (
          <div>
            <p style={{ color: "var(--ar-muted)", marginBottom: 16 }}>{m.submitSignInFirst}</p>
            <button
              type="button"
              className="ar-btn ar-btn-primary"
              onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/submit", locale)}`)}
            >
              {m.accountSignIn}
            </button>
          </div>
        ) : (
          <form className="ar-form" onSubmit={onSubmit}>
            <div className="ar-field">
              <label htmlFor="sub-name">Platform Name</label>
              <input id="sub-name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="ar-field">
              <label htmlFor="sub-url">Official Website (HTTPS)</label>
              <input id="sub-url" type="url" required placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <div className="ar-field">
              <label htmlFor="sub-topic">Category</label>
              <select id="sub-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="dam-library">DAM Libraries</option>
                <option value="brand-portal">Brand Portals</option>
                <option value="creative-review">Creative Review</option>
                <option value="media-transform">Media Transform</option>
                <option value="product-content">Product Content</option>
                <option value="file-delivery">File Delivery</option>
              </select>
            </div>
            <div className="ar-field">
              <label htmlFor="sub-sum">Short Summary</label>
              <textarea id="sub-sum" rows={3} required minLength={10} value={summary} onChange={(e) => setSummary(e.target.value)} />
            </div>
            <div className="ar-field">
              <label htmlFor="sub-offer">Pricing / Offer Note (optional)</label>
              <input id="sub-offer" value={offer} onChange={(e) => setOffer(e.target.value)} />
            </div>
            <div className="ar-field">
              <label htmlFor="sub-tier">Listing Tier</label>
              <select id="sub-tier" value={tier} onChange={(e) => setTier(e.target.value as "standard" | "featured")}>
                <option value="standard">Standard review (Free)</option>
                <option value="featured">Featured &amp; verified ($29 one-time)</option>
              </select>
            </div>
            {err && <p style={{ color: "var(--ar-warn)", margin: 0 }}>{err}</p>}
            {msg && <p style={{ color: "var(--ar-accent)", margin: 0, fontWeight: 600 }}>{msg}</p>}
            <button type="submit" className="ar-btn ar-btn-primary" disabled={submitting}>{m.submitBtn}</button>
          </form>
        )}
      </div>
    </main>
  );
}

export function AccountView({ locale }: { locale: SiteLocale }) {
  const m = getMessages(locale);
  const { account, startGoogleSignIn, signOut } = useAssetRuffAccount();
  return (
    <main className="ar-container ar-page">
      <div className="ar-page-head">
        <h1>{m.accountTitle}</h1>
        <p>{m.accountSub}</p>
      </div>
      <div className="ar-card" style={{ maxWidth: 640 }}>
        {account.loading ? (
          <p style={{ color: "var(--ar-muted)" }}>Checking account status...</p>
        ) : account.loggedIn ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div><strong>{account.email}</strong></div>
            <div>
              <span className={`ar-tag ${account.active ? "ar-tag-oss" : ""}`}>
                {account.active ? m.accountStatusActive : m.accountStatusFree}
              </span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
              <Link to="/$" params={{ _splat: "export" }} className="ar-btn ar-btn-primary ar-btn-sm">
                {m.navPricing}
              </Link>
              <button type="button" className="ar-btn ar-btn-outline ar-btn-sm" onClick={signOut}>
                {m.accountSignOut}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="ar-btn ar-btn-primary"
            onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/account", locale)}`)}
          >
            {m.accountSignIn}
          </button>
        )}
      </div>
    </main>
  );
}

export function LegalView({ kind }: { kind: "privacy" | "terms" | "refund" | "media-credits" }) {
  const content: Record<typeof kind, { title: string; paragraphs: string[] }> = {
    privacy: {
      title: "Privacy Policy",
      paragraphs: [
        "AssetRuff does not sell personal information or place third-party advertising trackers.",
        "If you sign in with Google, account authentication and payment records are processed via windseed.app and Dodo Payments.",
        "Anonymous aggregate page analytics are collected on the production domain only to improve directory quality.",
      ],
    },
    terms: {
      title: "Terms of Use",
      paragraphs: [
        "AssetRuff publishes public software rate cards, open-source licenses, and budget estimator outputs strictly for reference.",
        "All vendor names, marks, and pricing belong to their respective owners. Confirm final quotes, storage overage rules, and taxes on official invoices.",
        "AssetRuff does not provide legal, tax, or enterprise procurement certification advice.",
      ],
    },
    refund: {
      title: "Refund Policy",
      paragraphs: [
        "Because the Pro Excel Workbook ($12) is delivered as a downloadable digital file immediately upon payment, contact support within 14 days if a file defect prevents use or you were billed twice.",
        "Featured Vendor Listing fees ($29) cover editorial pricing verification; rejected submissions that cannot be listed receive a full refund.",
      ],
    },
    "media-credits": {
      title: "Media Credits",
      paragraphs: [
        "All platform logos and website preview screenshots are captured directly from publicly accessible vendor homepages solely for editorial comparison and directory identification.",
        "To request a screenshot refresh or removal, submit feedback from the site footer or verify ownership on the vendor submission page.",
      ],
    },
  };
  const doc = content[kind];
  return (
    <main className="ar-container ar-page">
      <article className="ar-card ar-prose">
        <h1 style={{ fontSize: 30, marginBottom: 16 }}>{doc.title}</h1>
        {doc.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </article>
    </main>
  );
}
