import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { BudgetScenario, ComparePair, GuideMeta } from "../data/collections";
import {
  DEFAULT_INPUT,
  estimateToolCost,
  formatStorage,
  formatUsd,
  items,
  itemsBySlug,
  STORAGE_PRESETS,
  type BillingCycle,
  type DirectoryItem,
} from "../lib/catalog";
import { fmt, getMessages } from "../lib/i18n";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { billingLabel, categoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import { MissingPage } from "./missing";

export interface GuideSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface GuideDoc {
  slug: string;
  title: string;
  summary: string;
  published: string;
  readMin: number;
  sections: GuideSection[];
}

export function ToolDetailView({
  slug,
  locale,
  pairs,
}: {
  slug: string;
  locale: SiteLocale;
  pairs: ComparePair[];
}) {
  const m = getMessages(locale);
  const item = itemsBySlug[slug];
  const [storageGb, setStorageGb] = useState<number>(DEFAULT_INPUT.storageGb);
  const [seats, setSeats] = useState<number>(DEFAULT_INPUT.seats);
  const [cycle, setCycle] = useState<BillingCycle>(DEFAULT_INPUT.cycle);

  if (!item) return <MissingPage locale={locale} />;
  const est = estimateToolCost(item, { storageGb, seats, cycle });
  const related = pairs.filter((p) => p.a === slug || p.b === slug).slice(0, 6);

  return (
    <main className="ar-container ar-page">
      <p style={{ margin: "0 0 16px" }}>
        <Link to="/" style={{ color: "var(--ar-accent)", fontWeight: 600 }}>← {m.detailBack}</Link>
      </p>

      <div className="ar-grid-2" style={{ alignItems: "start", gap: 24 }}>
        <div className="ar-card">
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
            <img src={item.logo} alt={`${item.name} logo`} width={44} height={44} style={{ borderRadius: 8, background: "var(--ar-soft)", padding: 4, objectFit: "contain" }} />
            <div>
              <h1 style={{ fontSize: 28 }}>{item.name}</h1>
              <span className="ar-tag">{categoryLabel(item.category, locale)}</span>
            </div>
          </div>
          <p style={{ color: "var(--ar-muted)", marginBottom: 16 }}>{item.summary}</p>

          <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--ar-border)", marginBottom: 18 }}>
            <img src={item.preview} alt={`${item.name} preview`} width={960} height={600} style={{ width: "100%", height: "auto", display: "block" }} />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <a href={item.website} target="_blank" rel="noopener noreferrer" className="ar-btn ar-btn-primary">{m.detailVisitSite}</a>
            {item.pricing?.pricingUrl && (
              <a href={item.pricing.pricingUrl} target="_blank" rel="noopener noreferrer" className="ar-btn ar-btn-outline" onClick={() => trackEvent("price_opened", item.slug)}>
                {m.detailPricingPage}
              </a>
            )}
            {item.repo && (
              <a href={`https://github.com/${item.repo}`} target="_blank" rel="noopener noreferrer" className="ar-btn ar-btn-outline">
                {m.detailGithub}
              </a>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="ar-card">
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>{m.detailEstAtScale}</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              {STORAGE_PRESETS.map((gb) => (
                <button key={gb} type="button" className={`ar-btn ar-btn-sm ${storageGb === gb ? "ar-btn-dark" : "ar-btn-outline"}`} onClick={() => setStorageGb(gb)}>
                  {formatStorage(gb)}
                </button>
              ))}
              <select aria-label={m.labelSeats} className="ar-sort-select" value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                {[1, 3, 5, 10, 25, 50].map((s) => <option key={s} value={s}>{s} seats</option>)}
              </select>
              <select aria-label={m.labelCycle} className="ar-sort-select" value={cycle} onChange={(e) => setCycle(e.target.value as BillingCycle)}>
                <option value="annual">{m.cycleAnnual}</option>
                <option value="monthly">{m.cycleMonthly}</option>
              </select>
            </div>

            {est ? (
              <div className="ar-readout-box">
                <div>
                  <div style={{ fontSize: 12, color: "var(--ar-subtle)" }}>{formatStorage(storageGb)} · {seats} seats · {cycle}</div>
                  <div style={{ fontSize: 28, fontWeight: 700, fontFamily: "var(--ar-font-display)" }}>
                    {formatUsd(est.monthlyUsd)} <span style={{ fontSize: 14, color: "var(--ar-subtle)" }}>{m.perMo}</span>
                  </div>
                </div>
                <div style={{ textAlign: "right", fontFamily: "var(--ar-font-mono)", fontSize: 13, color: "var(--ar-muted)" }}>
                  {formatUsd(est.annualUsd)} {m.perYr}
                </div>
              </div>
            ) : (
              <p style={{ color: "var(--ar-muted)", margin: 0 }}>{m.detailNoPricing}</p>
            )}

            <table className="ar-mini-table" style={{ marginTop: 14 }}>
              <tbody>
                <tr><th>{m.labelCategory}</th><td>{categoryLabel(item.category, locale)}</td></tr>
                <tr><th>{m.labelBilling}</th><td>{billingLabel(item.billingModel, locale)}</td></tr>
                {item.pricing?.planName && <tr><th>{m.labelPlan}</th><td>{item.pricing.planName}</td></tr>}
                {item.pricing?.freeTierSummary && <tr><th>{m.labelFreeTier}</th><td>{item.pricing.freeTierSummary}</td></tr>}
                {item.pricing?.annualDiscountPct ? <tr><th>{m.labelDiscount}</th><td>{item.pricing.annualDiscountPct}%</td></tr> : null}
                {item.license && <tr><th>{m.labelLicense}</th><td>{item.license}</td></tr>}
                {item.stars > 0 && <tr><th>{m.labelStars}</th><td>{item.stars.toLocaleString("en-US")}</td></tr>}
                {item.pricing?.verified && <tr><th>{m.labelVerified}</th><td>{item.pricing.verified}</td></tr>}
              </tbody>
            </table>
          </div>

          {item.pricing && item.pricing.tiers.length > 0 && (
            <div className="ar-card">
              <h2 style={{ fontSize: 18, marginBottom: 12 }}>{m.detailTierTable}</h2>
              <div className="ar-table-scroll">
                <table className="ar-data-table">
                  <thead>
                    <tr>
                      <th>{m.detailCapCol}</th>
                      <th>{m.detailMonthlyCol}</th>
                      <th>{m.detailSeatsCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.pricing.tiers.map((tier, idx) => (
                      <tr key={idx}>
                        <td>{tier.maxGb >= 90000 ? "Unlimited" : formatStorage(tier.maxGb)}</td>
                        <td>{formatUsd(tier.annualMonthlyUsd)}</td>
                        <td>{tier.seatsIncluded >= 900 ? "Unlimited" : tier.seatsIncluded}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {related.length > 0 && (
            <div className="ar-card">
              <h2 style={{ fontSize: 18, marginBottom: 12 }}>{m.detailRelatedPairs}</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {related.map((p) => {
                  const other = itemsBySlug[p.a === slug ? p.b : p.a];
                  if (!other) return null;
                  return (
                    <Link key={p.slug} to="/$" params={{ _splat: `compare/${p.slug}` }} className="ar-btn ar-btn-outline" style={{ justifyContent: "space-between" }}>
                      <span>{item.name} vs {other.name}</span>
                      <span>→</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export function CompareIndexView({
  locale,
  pairs,
  customIds,
}: {
  locale: SiteLocale;
  pairs: ComparePair[];
  customIds?: string[];
}) {
  const m = getMessages(locale);
  const picked: DirectoryItem[] = (customIds ?? []).map((id) => itemsBySlug[id]).filter(Boolean);

  return (
    <main className="ar-container ar-page">
      <div className="ar-page-head">
        <h1>{picked.length > 0 ? m.compareCustomTitle : m.compareTitle}</h1>
        <p>{m.compareSub}</p>
      </div>

      {picked.length > 0 && (
        <div className="ar-card" style={{ marginBottom: 24 }}>
          <div className="ar-table-scroll">
            <table className="ar-data-table">
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Category</th>
                  <th>500 GB / 5 seats</th>
                  <th>1 TB / 5 seats</th>
                  <th>5 TB / 10 seats</th>
                  <th>Published Rate</th>
                </tr>
              </thead>
              <tbody>
                {picked.map((it) => {
                  const e500 = estimateToolCost(it, { storageGb: 500, seats: 5, cycle: "annual" });
                  const e1k = estimateToolCost(it, { storageGb: 1000, seats: 5, cycle: "annual" });
                  const e5k = estimateToolCost(it, { storageGb: 5000, seats: 10, cycle: "annual" });
                  return (
                    <tr key={it.slug}>
                      <td><Link to="/$" params={{ _splat: `tools/${it.slug}` }}><strong>{it.name}</strong></Link></td>
                      <td>{categoryLabel(it.category, locale)}</td>
                      <td>{e500 ? formatUsd(e500.monthlyUsd) : m.customQuote}</td>
                      <td>{e1k ? formatUsd(e1k.monthlyUsd) : m.customQuote}</td>
                      <td>{e5k ? formatUsd(e5k.monthlyUsd) : m.customQuote}</td>
                      <td>{it.pricing?.priceLabel ?? m.customQuote}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="ar-grid-2">
        {pairs.map((p) => {
          const a = itemsBySlug[p.a];
          const b = itemsBySlug[p.b];
          if (!a || !b) return null;
          return (
            <Link key={p.slug} to="/$" params={{ _splat: `compare/${p.slug}` }} className="ar-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 4 }}>{a.name} vs {b.name}</h2>
                <span style={{ fontSize: 13, color: "var(--ar-muted)" }}>{categoryLabel(a.category, locale)}</span>
              </div>
              <span className="ar-tag">Compare →</span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

export function ComparePairView({
  pairSlug,
  locale,
  pairs,
}: {
  pairSlug: string;
  locale: SiteLocale;
  pairs: ComparePair[];
}) {
  const m = getMessages(locale);
  const pair = pairs.find((p) => p.slug === pairSlug);
  const [slugA, slugB] = pair ? [pair.a, pair.b] : pairSlug.split("-vs-");
  const a = itemsBySlug[slugA];
  const b = itemsBySlug[slugB];
  if (!a || !b) return <MissingPage locale={locale} />;

  const scales = [
    { label: "100 GB · 3 seats", storageGb: 100, seats: 3 },
    { label: "500 GB · 5 seats", storageGb: 500, seats: 5 },
    { label: "1 TB · 5 seats", storageGb: 1000, seats: 5 },
    { label: "2 TB · 10 seats", storageGb: 2000, seats: 10 },
    { label: "5 TB · 10 seats", storageGb: 5000, seats: 10 },
  ];

  return (
    <main className="ar-container ar-page">
      <p style={{ margin: "0 0 14px" }}>
        <Link to="/$" params={{ _splat: "compare" }} style={{ color: "var(--ar-accent)", fontWeight: 600 }}>← {m.compareTitle}</Link>
      </p>
      <div className="ar-page-head">
        <h1>{a.name} vs {b.name} Pricing (2026)</h1>
        <p>{a.summary} — compared directly against {b.name}.</p>
      </div>

      <div className="ar-card" style={{ marginBottom: 22 }}>
        <div className="ar-table-scroll">
          <table className="ar-data-table">
            <thead>
              <tr>
                <th>Scale (Annual billing)</th>
                <th>{a.name}</th>
                <th>{b.name}</th>
                <th>Difference</th>
              </tr>
            </thead>
            <tbody>
              {scales.map((sc) => {
                const ea = estimateToolCost(a, { storageGb: sc.storageGb, seats: sc.seats, cycle: "annual" });
                const eb = estimateToolCost(b, { storageGb: sc.storageGb, seats: sc.seats, cycle: "annual" });
                const diff = ea && eb ? eb.monthlyUsd - ea.monthlyUsd : null;
                return (
                  <tr key={sc.label}>
                    <td><strong>{sc.label}</strong></td>
                    <td>{ea ? `${formatUsd(ea.monthlyUsd)}/mo` : m.customQuote}</td>
                    <td>{eb ? `${formatUsd(eb.monthlyUsd)}/mo` : m.customQuote}</td>
                    <td>{diff === null ? "—" : diff === 0 ? "Same" : diff > 0 ? `${a.name} saves ${formatUsd(diff)}/mo` : `${b.name} saves ${formatUsd(-diff)}/mo`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ar-grid-2">
        {[a, b].map((it) => (
          <div key={it.slug} className="ar-card">
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>{it.name}</h2>
            <p style={{ fontSize: 14, color: "var(--ar-muted)", marginBottom: 12 }}>{it.pricing?.priceLabel ?? m.customQuote}</p>
            <div style={{ display: "flex", gap: 10 }}>
              <Link to="/$" params={{ _splat: `tools/${it.slug}` }} className="ar-btn ar-btn-outline ar-btn-sm">View tiers</Link>
              <a href={it.website} target="_blank" rel="noopener noreferrer" className="ar-btn ar-btn-primary ar-btn-sm">{m.detailVisitSite}</a>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export function BudgetIndexView({
  locale,
  scenarios,
}: {
  locale: SiteLocale;
  scenarios: BudgetScenario[];
}) {
  const m = getMessages(locale);
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <main className="ar-container ar-page">
      <div className="ar-page-head">
        <h1>{m.budgetTitle}</h1>
        <p>{m.budgetSub}</p>
      </div>
      <div className="ar-grid-3">
        {scenarios.map((sc) => (
          <Link key={sc.slug} to="/$" params={{ _splat: `budget/${sc.slug}` }} className="ar-card">
            <div className="ar-tier-cap">{formatStorage(sc.storageGb)} · {sc.seats} seats</div>
            <h2 style={{ fontSize: 17, marginBottom: 6 }}>{isZh ? sc.titleZh : sc.titleEn}</h2>
            <span className="ar-tag">{sc.cycle === "annual" ? m.cycleAnnual : m.cycleMonthly}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function BudgetScenarioView({
  scenarioSlug,
  locale,
  scenarios,
}: {
  scenarioSlug: string;
  locale: SiteLocale;
  scenarios: BudgetScenario[];
}) {
  const m = getMessages(locale);
  const isZh = locale === "zh" || locale === "zh-tw";
  const sc = scenarios.find((x) => x.slug === scenarioSlug);
  if (!sc) return <MissingPage locale={locale} />;

  const rows = items
    .filter((it) => it.pricing && it.pricing.mode !== "oss")
    .map((it) => ({ item: it, est: estimateToolCost(it, { storageGb: sc.storageGb, seats: sc.seats, cycle: sc.cycle })! }))
    .sort((a, b) => a.est.monthlyUsd - b.est.monthlyUsd);

  return (
    <main className="ar-container ar-page">
      <p style={{ margin: "0 0 14px" }}>
        <Link to="/$" params={{ _splat: "budget" }} style={{ color: "var(--ar-accent)", fontWeight: 600 }}>← {m.budgetTitle}</Link>
      </p>
      <div className="ar-page-head">
        <h1>{isZh ? sc.titleZh : sc.titleEn}</h1>
        <p>{rows.length} verified commercial platforms ranked by estimated monthly cost.</p>
      </div>
      <div className="ar-card">
        <div className="ar-table-scroll">
          <table className="ar-data-table">
            <thead>
              <tr>
                <th>Platform</th>
                <th>Category</th>
                <th>Est. Monthly</th>
                <th>Est. Annual</th>
                <th>Rate Summary</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ item, est }) => (
                <tr key={item.slug}>
                  <td><Link to="/$" params={{ _splat: `tools/${item.slug}` }}><strong>{item.name}</strong></Link></td>
                  <td>{categoryLabel(item.category, locale)}</td>
                  <td><strong>{formatUsd(est.monthlyUsd)}</strong></td>
                  <td>{formatUsd(est.annualUsd)}</td>
                  <td>{item.pricing?.priceLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export function GuidesIndexView({
  locale,
  guides,
}: {
  locale: SiteLocale;
  guides: GuideMeta[];
}) {
  const m = getMessages(locale);
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <main className="ar-container ar-page">
      <div className="ar-page-head">
        <h1>{m.guidesTitle}</h1>
        <p>{m.guidesSub}</p>
      </div>
      <div className="ar-grid-2">
        {guides.map((g) => (
          <Link key={g.slug} to="/$" params={{ _splat: `guides/${g.slug}` }} className="ar-card">
            <div className="ar-tier-cap">{g.published} · {fmt(m.guideReadMin, { min: g.readMin })}</div>
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>{isZh ? g.titleZh : g.titleEn}</h2>
            <p style={{ margin: 0, color: "var(--ar-muted)", fontSize: 14 }}>{isZh ? g.descZh : g.descEn}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function GuideArticleView({
  doc,
  locale,
}: {
  doc: GuideDoc | null;
  locale: SiteLocale;
}) {
  const m = getMessages(locale);
  if (!doc) return <MissingPage locale={locale} />;

  return (
    <main className="ar-container ar-page">
      <p style={{ margin: "0 0 14px" }}>
        <Link to="/$" params={{ _splat: "guides" }} style={{ color: "var(--ar-accent)", fontWeight: 600 }}>← {m.guideBack}</Link>
      </p>
      <article className="ar-card ar-prose">
        <div className="ar-tier-cap">{doc.published} · {fmt(m.guideReadMin, { min: doc.readMin })}</div>
        <h1 style={{ fontSize: "clamp(26px, 3vw, 34px)", marginBottom: 14 }}>{doc.title}</h1>
        <p style={{ fontSize: 16 }}>{doc.summary}</p>
        {doc.sections.map((sec, idx) => (
          <section key={idx}>
            <h2>{sec.heading}</h2>
            <p>{sec.body}</p>
            {sec.bullets && sec.bullets.length > 0 && (
              <ul>
                {sec.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            )}
          </section>
        ))}
      </article>
    </main>
  );
}
