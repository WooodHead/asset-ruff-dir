import { createFileRoute } from "@tanstack/react-router";
import { MissingPage } from "../components/missing";
import { AccountView, ExportView, LegalView, PricingView, SubmitView } from "../components/pages";
import {
  BudgetIndexView,
  BudgetScenarioView,
  CompareIndexView,
  ComparePairView,
  GuideArticleView,
  GuidesIndexView,
  ToolDetailView,
  type GuideDoc,
} from "../components/subpages";
import { itemsBySlug } from "../lib/catalog";
import { getMessages, loadMessages } from "../lib/i18n";
import {
  BILINGUAL_ONLY_LOCALES,
  buildMultilingualHeadLinks,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";

const ORIGIN = "https://assetruff.windseed.app";

const GUIDE_LOADERS = import.meta.glob<{ default: GuideDoc }>("../data/guides/*.json");

export const Route = createFileRoute("/$")({
  validateSearch: (search: Record<string, unknown>): { ids?: string } => ({
    ...(typeof search.ids === "string" ? { ids: search.ids } : {}),
  }),
  loader: async ({ params, context }) => {
    const locale = context.getLocale() as SiteLocale;
    const messages = await loadMessages(locale);
    const splat = (params._splat ?? "").replace(/^\/+|\/+$/g, "");
    const collections = await import("../data/collections");
    let guideDoc: GuideDoc | null = null;
    if (splat.startsWith("guides/")) {
      const slug = splat.slice(7);
      const isZh = locale === "zh" || locale === "zh-tw";
      const key = `../data/guides/${slug}.${isZh ? "zh" : "en"}.json`;
      const fallbackKey = `../data/guides/${slug}.en.json`;
      const loader = GUIDE_LOADERS[key] ?? GUIDE_LOADERS[fallbackKey];
      if (loader) {
        const mod = await loader();
        guideDoc = mod.default;
      }
    }
    return {
      locale,
      messages,
      splat,
      pairs: collections.COMPARE_PAIRS,
      scenarios: collections.BUDGET_SCENARIOS,
      guides: collections.GUIDES,
      guideDoc,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "AssetRuff" }] };
    const { locale, messages, splat, pairs, scenarios, guides, guideDoc } = loaderData;
    const m = messages ?? getMessages(locale);
    const path = `/${splat}`;
    const isZh = locale === "zh" || locale === "zh-tw";
    let title = `AssetRuff — ${m.brandTag}`;
    let desc = m.heroSubtitle;
    let hreflangLocales: readonly SiteLocale[] | undefined;

    if (splat.startsWith("tools/")) {
      const it = itemsBySlug[splat.slice(6)];
      if (it) {
        title = `${it.name} Pricing & Storage Tiers (2026) | AssetRuff`;
        desc = it.pricing?.priceLabel ? `${it.name}: ${it.pricing.priceLabel}. ${it.summary}` : it.summary;
      }
    } else if (splat === "compare") {
      title = `${m.compareTitle} | AssetRuff`;
      desc = m.compareSub;
    } else if (splat.startsWith("compare/")) {
      const pair = pairs.find((x) => x.slug === splat.slice(8));
      if (pair) {
        const a = itemsBySlug[pair.a];
        const b = itemsBySlug[pair.b];
        if (a && b) {
          title = `${a.name} vs ${b.name} Pricing (2026) | AssetRuff`;
          desc = `${a.summary} — compared against ${b.name}.`;
        }
      }
    } else if (splat === "budget") {
      title = `${m.budgetTitle} | AssetRuff`;
      desc = m.budgetSub;
    } else if (splat.startsWith("budget/")) {
      const sc = scenarios.find((x) => x.slug === splat.slice(7));
      if (sc) {
        title = `${isZh ? sc.titleZh : sc.titleEn} | AssetRuff`;
        desc = m.budgetSub;
      }
    } else if (splat === "guides") {
      title = `${m.guidesTitle} | AssetRuff`;
      desc = m.guidesSub;
      hreflangLocales = BILINGUAL_ONLY_LOCALES;
    } else if (splat.startsWith("guides/")) {
      const g = guides.find((x) => x.slug === splat.slice(7));
      if (guideDoc) {
        title = `${guideDoc.title} | AssetRuff`;
        desc = guideDoc.summary;
      } else if (g) {
        title = `${isZh ? g.titleZh : g.titleEn} | AssetRuff`;
        desc = isZh ? g.descZh : g.descEn;
      }
      hreflangLocales = BILINGUAL_ONLY_LOCALES;
    } else if (splat === "pricing") {
      title = `${m.pricingTitle} | AssetRuff`;
      desc = m.pricingSub;
    } else if (splat === "export") {
      title = `${m.exportTitle} | AssetRuff`;
      desc = m.exportSub;
    } else if (splat === "submit") {
      title = `${m.submitTitle} | AssetRuff`;
      desc = m.submitSub;
    } else if (splat === "account") {
      title = `${m.accountTitle} | AssetRuff`;
      desc = m.accountSub;
    }

    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
      links: buildMultilingualHeadLinks(ORIGIN, path, locale, hreflangLocales),
    };
  },
  component: CatchAllPage,
});

function CatchAllPage() {
  const { locale, splat, pairs, scenarios, guides, guideDoc } = Route.useLoaderData();
  const search = Route.useSearch();

  if (splat.startsWith("tools/")) {
    return <ToolDetailView slug={splat.slice(6)} locale={locale} pairs={pairs} />;
  }
  if (splat === "compare") {
    const ids = search.ids ? search.ids.split(",").filter(Boolean).slice(0, 3) : undefined;
    return <CompareIndexView locale={locale} pairs={pairs} customIds={ids} />;
  }
  if (splat.startsWith("compare/")) {
    return <ComparePairView pairSlug={splat.slice(8)} locale={locale} pairs={pairs} />;
  }
  if (splat === "budget") {
    return <BudgetIndexView locale={locale} scenarios={scenarios} />;
  }
  if (splat.startsWith("budget/")) {
    return <BudgetScenarioView scenarioSlug={splat.slice(7)} locale={locale} scenarios={scenarios} />;
  }
  if (splat === "guides") {
    return <GuidesIndexView locale={locale} guides={guides} />;
  }
  if (splat.startsWith("guides/")) {
    return <GuideArticleView doc={guideDoc} locale={locale} />;
  }
  if (splat === "pricing") return <PricingView locale={locale} />;
  if (splat === "export") return <ExportView locale={locale} />;
  if (splat === "submit") return <SubmitView locale={locale} />;
  if (splat === "account") return <AccountView locale={locale} />;
  if (splat === "privacy") return <LegalView kind="privacy" />;
  if (splat === "terms") return <LegalView kind="terms" />;
  if (splat === "refund") return <LegalView kind="refund" />;
  if (splat === "media-credits") return <LegalView kind="media-credits" />;
  return <MissingPage locale={locale} />;
}
