import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  buildStorageBenchmarks,
  CATEGORIES,
  DEFAULT_INPUT,
  estimateToolCost,
  formatStorage,
  formatUsd,
  items,
  STORAGE_PRESETS,
  type BillingCycle,
  type CategoryId,
} from "../lib/catalog";
import { fmt, getMessages } from "../lib/i18n";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { billingLabel, categoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface DiscoveredRepo {
  slug: string;
  name: string;
  website: string;
  stars: number;
}

type ModeFilter = "all" | "commercial" | "oss" | "free";
type SortKey = "default" | "low" | "high" | "stars" | "name";

export function DirectoryView({ locale }: { locale: SiteLocale }) {
  const m = getMessages(locale);
  const navigate = useNavigate();

  const [storageGb, setStorageGb] = useState<number>(DEFAULT_INPUT.storageGb);
  const [seats, setSeats] = useState<number>(DEFAULT_INPUT.seats);
  const [cycle, setCycle] = useState<BillingCycle>(DEFAULT_INPUT.cycle);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("default");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    trackEvent("directory_visit", "", localizePath("/", locale));
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredRepo[] }>) : null))
      .then((d) => {
        if (d?.items?.length) setDiscovered(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, [locale]);

  const input = useMemo(() => ({ storageGb, seats, cycle }), [storageGb, seats, cycle]);
  const benchmarks = useMemo(() => buildStorageBenchmarks(seats, cycle), [seats, cycle]);

  const catCounts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const it of items) map[it.category] = (map[it.category] ?? 0) + 1;
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => {
      if (cat !== "all" && it.category !== cat) return false;
      if (modeFilter === "commercial" && (!it.pricing || it.pricing.mode === "oss")) return false;
      if (modeFilter === "oss" && (!it.pricing || it.pricing.mode !== "oss")) return false;
      if (modeFilter === "free" && !(it.pricing?.freeTierSummary && /free/i.test(it.pricing.freeTierSummary))) return false;
      if (q && !`${it.name} ${it.summary} ${it.category} ${it.license}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const scored = list.map((it) => ({
      item: it,
      est: estimateToolCost(it, input),
    }));

    scored.sort((a, b) => {
      if (sortBy === "name") return a.item.name.localeCompare(b.item.name);
      if (sortBy === "stars") return b.item.stars - a.item.stars || a.item.name.localeCompare(b.item.name);
      if (sortBy === "low") {
        const av = a.est ? (a.item.pricing?.mode === "oss" ? -1 : a.est.monthlyUsd) : 9999999;
        const bv = b.est ? (b.item.pricing?.mode === "oss" ? -1 : b.est.monthlyUsd) : 9999999;
        return av - bv || a.item.name.localeCompare(b.item.name);
      }
      if (sortBy === "high") {
        const av = a.est && a.item.pricing?.mode !== "oss" ? a.est.monthlyUsd : -1;
        const bv = b.est && b.item.pricing?.mode !== "oss" ? b.est.monthlyUsd : -1;
        return bv - av || a.item.name.localeCompare(b.item.name);
      }
      const rank = (x: typeof a) =>
        x.item.pricing && x.item.pricing.mode !== "oss" ? 0 : x.item.pricing?.mode === "oss" ? 1 : 2;
      return rank(a) - rank(b) || b.item.stars - a.item.stars || a.item.name.localeCompare(b.item.name);
    });

    return scored;
  }, [cat, modeFilter, query, sortBy, input]);

  function toggleSelect(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      trackEvent("compare_added", slug);
      return [...prev, slug];
    });
  }

  function openCompare() {
    if (selected.length < 1) return;
    trackEvent("compare_opened", selected.join("-"));
    navigate({ to: "/$", params: { _splat: "compare" }, search: { ids: selected.join(",") } });
  }

  const seatsLabel = locale === "zh" || locale === "zh-tw" ? `${seats} 席位` : `${seats} seats`;

  return (
    <>
      <section className="ar-masthead">
        <div className="ar-container">
          <span className="ar-eyebrow">{m.brandTag}</span>
          <h1>{m.heroTitle}</h1>
          <p className="ar-masthead-sub">{m.heroSubtitle}</p>

          <div className="ar-control-bar" role="group" aria-label="Cost estimator inputs">
            <div className="ar-ctrl-group">
              <span className="ar-ctrl-label">{m.labelStorage}</span>
              <div className="ar-seg">
                {STORAGE_PRESETS.map((gb) => (
                  <button
                    key={gb}
                    type="button"
                    className={storageGb === gb ? "is-on" : ""}
                    onClick={() => {
                      setStorageGb(gb);
                      trackEvent("budget_changed", `gb_${gb}`);
                    }}
                  >
                    {formatStorage(gb)}
                  </button>
                ))}
              </div>
            </div>

            <div className="ar-ctrl-group">
              <span className="ar-ctrl-label">{m.labelSeats}</span>
              <div className="ar-stepper-light">
                <button type="button" aria-label="Decrease seats" onClick={() => setSeats((s) => Math.max(1, s - (s > 10 ? 5 : 1)))}>−</button>
                <span>{seats}</span>
                <button type="button" aria-label="Increase seats" onClick={() => setSeats((s) => Math.min(200, s + (s >= 10 ? 5 : 1)))}>+</button>
              </div>
            </div>

            <div className="ar-ctrl-group">
              <span className="ar-ctrl-label">{m.labelCycle}</span>
              <div className="ar-seg">
                <button type="button" className={cycle === "annual" ? "is-on" : ""} onClick={() => setCycle("annual")}>{m.cycleAnnual}</button>
                <button type="button" className={cycle === "monthly" ? "is-on" : ""} onClick={() => setCycle("monthly")}>{m.cycleMonthly}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="ar-container ar-strip-wrap">
        <div className="ar-tier-strip" aria-label={m.storageStripTitle}>
          {benchmarks.map((b) => (
            <button
              key={b.gb}
              type="button"
              className={`ar-tier-card${storageGb === b.gb ? " is-selected" : ""}`}
              onClick={() => {
                setStorageGb(b.gb);
                trackEvent("budget_changed", `bench_${b.gb}`);
              }}
            >
              <div className="ar-tier-cap">{b.label} · {seatsLabel}</div>
              <div className="ar-tier-price">
                {formatUsd(b.medianUsd)}
                <span> {m.perMo}</span>
              </div>
              <div className="ar-tier-meta">
                {m.medianPrefix} · {m.cheapestPrefix} {b.cheapestName} ({formatUsd(b.cheapestUsd)})
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="ar-container ar-workspace">
        <aside className="ar-sidebar">
          <div className="ar-panel">
            <label htmlFor="ar-search" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
              {m.searchPlaceholder}
            </label>
            <input
              id="ar-search"
              type="search"
              className="ar-search-input"
              placeholder={m.searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.length === 3) trackEvent("search_used", "query");
              }}
            />
          </div>

          <div className="ar-panel">
            <h3>{m.filterSectionCat}</h3>
            <div className="ar-filter-list">
              <button type="button" className={`ar-filter-item${cat === "all" ? " is-on" : ""}`} onClick={() => setCat("all")}>
                <span>{m.filterAll}</span>
                <span>{catCounts.all}</span>
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`ar-filter-item${cat === c.id ? " is-on" : ""}`}
                  onClick={() => setCat(c.id)}
                >
                  <span>{categoryLabel(c.id, locale)}</span>
                  <span>{catCounts[c.id] ?? 0}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ar-panel">
            <h3>{m.filterSectionPricing}</h3>
            <div className="ar-filter-list">
              {([
                ["all", m.filterModeAll],
                ["commercial", m.filterCommercial],
                ["oss", m.filterOss],
                ["free", m.filterFreeTier],
              ] as [ModeFilter, string][]).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`ar-filter-item${modeFilter === key ? " is-on" : ""}`}
                  onClick={() => setModeFilter(key)}
                >
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ar-panel">
            <h3>{m.railProTitle}</h3>
            <p style={{ fontSize: 13, color: "var(--ar-muted)", margin: "0 0 12px" }}>{m.railProDesc}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <a
                href={`/api/export/sample?storageGb=${storageGb}&seats=${seats}&cycle=${cycle}`}
                className="ar-btn ar-btn-outline ar-btn-sm"
                onClick={() => trackEvent("sample_download", "sidebar")}
              >
                {m.railProBtn}
              </a>
              <Link to="/$" params={{ _splat: "pricing" }} className="ar-btn ar-btn-primary ar-btn-sm">
                {m.ctaWorkbook}
              </Link>
            </div>
          </div>

          <div className="ar-panel">
            <h3>{m.railVendorTitle}</h3>
            <p style={{ fontSize: 13, color: "var(--ar-muted)", margin: "0 0 12px" }}>{m.railVendorDesc}</p>
            <Link to="/$" params={{ _splat: "submit" }} className="ar-btn ar-btn-dark ar-btn-sm" style={{ width: "100%" }}>
              {m.railVendorBtn}
            </Link>
          </div>

          {discovered.length > 0 && (
            <div className="ar-panel">
              <h3>{m.discoveryTitle}</h3>
              <div className="ar-oss-list">
                {discovered.map((r) => (
                  <div key={r.slug} className="ar-oss-row">
                    <a href={r.website} target="_blank" rel="noopener noreferrer" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {r.name}
                    </a>
                    <span>★ {r.stars.toLocaleString("en-US")}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        <section>
          <div className="ar-toolbar">
            <span>{fmt(m.showingCount, { count: filtered.length })} · {formatStorage(storageGb)} · {seatsLabel} · {cycle === "annual" ? m.cycleAnnual : m.cycleMonthly}</span>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span>{m.sortLabel}</span>
              <select className="ar-sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
                <option value="default">{m.sortDefault}</option>
                <option value="low">{m.sortLowPrice}</option>
                <option value="high">{m.sortHighPrice}</option>
                <option value="stars">{m.sortStars}</option>
                <option value="name">{m.sortName}</option>
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="ar-card" style={{ textAlign: "center", padding: "48px 24px" }}>
              <p style={{ color: "var(--ar-muted)", marginBottom: 16 }}>{m.emptyFilter}</p>
              <button type="button" className="ar-btn ar-btn-outline" onClick={() => { setCat("all"); setModeFilter("all"); setQuery(""); }}>
                {m.resetFilters}
              </button>
            </div>
          ) : (
            <div className="ar-grid">
              {filtered.map(({ item, est }, idx) => {
                const isSelected = selected.includes(item.slug);
                const isOss = item.pricing?.mode === "oss";
                const eager = idx < 6;
                const seatsLabel = locale === "zh" || locale === "zh-tw" ? `${seats} 席位` : `${seats} seats`;

  return (
                  <article key={item.slug} className="ar-asset-card">
                    <Link
                      to="/$"
                      params={{ _splat: `tools/${item.slug}` }}
                      className="ar-asset-media"
                      onClick={() => trackEvent("tool_opened", item.slug)}
                    >
                      <img
                        src={item.preview}
                        alt={`${item.name} screenshot`}
                        width={640}
                        height={400}
                        loading={eager ? "eager" : "lazy"}
                        decoding={eager ? "sync" : "async"}
                      />
                    </Link>

                    <div className="ar-asset-body">
                      <div className="ar-asset-top">
                        <img
                          src={item.logo}
                          alt={`${item.name} logo`}
                          className="ar-asset-logo"
                          width={30}
                          height={30}
                          loading={eager ? "eager" : "lazy"}
                        />
                        <Link
                          to="/$"
                          params={{ _splat: `tools/${item.slug}` }}
                          className="ar-asset-title"
                          onClick={() => trackEvent("tool_opened", item.slug)}
                        >
                          {item.name}
                        </Link>
                      </div>

                      <div className="ar-asset-tags">
                        <span className="ar-tag">{categoryLabel(item.category, locale)}</span>
                        {isOss ? (
                          <span className="ar-tag ar-tag-oss">{item.license || "OSS"} · ★ {item.stars.toLocaleString("en-US")}</span>
                        ) : (
                          <span className="ar-tag">{billingLabel(item.billingModel, locale)}</span>
                        )}
                        {est?.nextCliffGb && est.cliffDeltaMonthly !== null && est.cliffDeltaMonthly > 0 && (
                          <span className="ar-tag ar-tag-cliff">
                            {fmt(m.cliffJumpWarn, { cap: formatStorage(est.nextCliffGb), delta: formatUsd(est.cliffDeltaMonthly) })}
                          </span>
                        )}
                      </div>

                      <p className="ar-asset-desc">{item.summary}</p>

                      <div className="ar-asset-foot">
                        <div>
                          {isOss ? (
                            <>
                              <div className="ar-price-big">$0</div>
                              <div className="ar-price-note">{m.freeSelfHost}</div>
                            </>
                          ) : est ? (
                            <>
                              <div className="ar-price-big">
                                {formatUsd(est.monthlyUsd)}
                                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--ar-subtle)" }}>
                                  {" "}{est.isAmortizedOnce ? m.amortizedOnce : m.perMo}
                                </span>
                              </div>
                              <div className="ar-price-note">{item.pricing?.priceLabel}</div>
                            </>
                          ) : (
                            <>
                              <div className="ar-price-big" style={{ fontSize: 16, color: "var(--ar-muted)" }}>{m.customQuote}</div>
                              <div className="ar-price-note">{billingLabel(item.billingModel, locale)}</div>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          className={`ar-btn ar-btn-sm ${isSelected ? "ar-btn-active" : "ar-btn-outline"}`}
                          onClick={() => toggleSelect(item.slug)}
                        >
                          {isSelected ? m.btnComparing : m.btnCompare}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {selected.length > 0 && (
        <div className="ar-compare-bar" role="region" aria-label="Comparison tray">
          <span>{selected.length} / 3</span>
          <button type="button" className="ar-btn ar-btn-primary ar-btn-sm" onClick={openCompare}>
            {m.openCompareBar}
          </button>
          <button type="button" className="ar-btn ar-btn-ghost-light ar-btn-sm" onClick={() => setSelected([])}>
            {m.clearCompare}
          </button>
        </div>
      )}
    </>
  );
}
