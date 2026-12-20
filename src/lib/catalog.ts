import rawCatalog from "../data/catalog.json";

export type CategoryId =
  | "dam-library"
  | "brand-portal"
  | "creative-review"
  | "media-transform"
  | "product-content"
  | "file-delivery";

export type BillingCycle = "annual" | "monthly";
export type PricingMode = "tier" | "seat-tier" | "storage-addon" | "usage-gb" | "flat" | "once" | "oss";
export type BillingModel = "subscription" | "usage" | "one-time" | "open-source" | "enterprise-quote";

export interface PricingTier {
  maxGb: number;
  annualMonthlyUsd: number;
  seatsIncluded: number;
}

export interface ToolPricing {
  billingModel: BillingModel;
  mode: PricingMode;
  tiers: PricingTier[];
  extraSeatMo: number;
  extraGbMo: number; // e.g. $0.05/GB or $0.23/GB or $0.04167/GB ($500/yr/TB)
  annualDiscountPct: number;
  hasPublishedMonthly: boolean;
  freeTierSummary: string;
  priceLabel: string;
  planName: string;
  pricingUrl: string;
  verified: string;
}

export interface DirectoryItem {
  slug: string;
  name: string;
  website: string;
  category: CategoryId;
  summary: string;
  logo: string;
  preview: string;
  repo: string;
  stars: number;
  license: string;
  billingModel: BillingModel;
  pricing: ToolPricing | null;
}

export interface EstimatorInput {
  storageGb: number;
  seats: number;
  cycle: BillingCycle;
}

export interface CostEstimate {
  monthlyUsd: number;
  annualUsd: number;
  tierCapGb: number;
  seatsIncluded: number;
  nextCliffGb: number | null;
  cliffDeltaMonthly: number | null;
  isAmortizedOnce: boolean;
}

interface RawPricing {
  dt: BillingModel;
  bm: PricingMode;
  t?: [number, number, number][];
  xs?: number;
  xg?: number;
  ad?: number;
  hm?: boolean;
  ft?: string;
  pl?: string;
  pn?: string;
  pu?: string;
  v?: string;
}

interface RawRecord {
  s: string;
  n: string;
  u: string;
  c: CategoryId;
  d: string;
  r?: string;
  st?: number;
  lic?: string;
  dt?: BillingModel;
  p?: RawPricing;
}

export const CATEGORIES: { id: CategoryId; labelEn: string; labelZh: string }[] = [
  { id: "dam-library", labelEn: "DAM Libraries", labelZh: "数字资产库" },
  { id: "brand-portal", labelEn: "Brand Portals", labelZh: "品牌门户" },
  { id: "creative-review", labelEn: "Creative Review", labelZh: "创意审校" },
  { id: "media-transform", labelEn: "Media Transform", labelZh: "媒体处理分发" },
  { id: "product-content", labelEn: "Product Content", labelZh: "商品资料管理" },
  { id: "file-delivery", labelEn: "File Delivery", labelZh: "大文件交付" },
];

export const STORAGE_PRESETS = [100, 500, 1000, 2000, 5000] as const;

export const DEFAULT_INPUT: EstimatorInput = {
  storageGb: 1000,
  seats: 5,
  cycle: "annual",
};

function hydrate(raw: RawRecord): DirectoryItem {
  const rp = raw.p;
  let pricing: ToolPricing | null = null;
  let billingModel: BillingModel = raw.dt ?? "enterprise-quote";
  if (rp) {
    billingModel = rp.dt;
    const isOss = rp.bm === "oss";
    const rawPu = rp.pu === "" ? raw.u : rp.pu ?? `${raw.u.replace(/\/$/, "")}/pricing`;
    pricing = {
      billingModel: rp.dt,
      mode: rp.bm,
      tiers: (rp.t ?? []).map(([maxGb, annualMonthlyUsd, seatsIncluded]) => ({
        maxGb,
        annualMonthlyUsd,
        seatsIncluded,
      })),
      extraSeatMo: rp.xs ?? 0,
      extraGbMo: rp.xg ?? 0,
      annualDiscountPct: rp.ad ?? 0,
      hasPublishedMonthly: Boolean(rp.hm),
      freeTierSummary: rp.ft ?? (isOss ? "Free self-hosted" : ""),
      priceLabel: rp.pl ?? (isOss ? "Open-source self-hosted" : "Custom quote"),
      planName: rp.pn ?? (isOss ? `${raw.lic ?? "OSS"} Edition` : "Standard"),
      pricingUrl: rawPu,
      verified: rp.v ?? "2026-12-20",
    };
  }
  return {
    slug: raw.s,
    name: raw.n,
    website: raw.u,
    category: raw.c,
    summary: raw.d,
    logo: `/media/items/logos/${raw.s}.png`,
    preview: `/media/items/previews/${raw.s}.jpg`,
    repo: raw.r ?? "",
    stars: raw.st ?? 0,
    license: raw.lic ?? "",
    billingModel,
    pricing,
  };
}

export const items: DirectoryItem[] = (rawCatalog as RawRecord[]).map(hydrate);
export const itemsBySlug: Record<string, DirectoryItem> = Object.fromEntries(items.map((it) => [it.slug, it]));
export const commercialItems: DirectoryItem[] = items.filter((it) => it.pricing && it.pricing.mode !== "oss");
export const ossItems: DirectoryItem[] = items.filter((it) => it.pricing && it.pricing.mode === "oss");
export const pricedItems: DirectoryItem[] = items.filter((it) => Boolean(it.pricing));

export function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

export function formatStorage(gb: number): string {
  if (gb >= 1000) return `${gb / 1000} TB`;
  return `${gb} GB`;
}

export function formatUsd(n: number): string {
  if (n === 0) return "$0";
  if (n < 10) return `$${n.toFixed(2)}`;
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

function pickTier(tiers: PricingTier[], gb: number): { tier: PricingTier; index: number } {
  if (tiers.length === 0) return { tier: { maxGb: 5000, annualMonthlyUsd: 0, seatsIncluded: 1 }, index: 0 };
  for (let i = 0; i < tiers.length; i++) {
    if (gb <= tiers[i].maxGb) return { tier: tiers[i], index: i };
  }
  return { tier: tiers[tiers.length - 1], index: tiers.length - 1 };
}

export function estimateToolCost(item: DirectoryItem, input: EstimatorInput): CostEstimate | null {
  const p = item.pricing;
  if (!p) return null;
  if (p.mode === "oss") {
    return {
      monthlyUsd: 0,
      annualUsd: 0,
      tierCapGb: 999999,
      seatsIncluded: 999,
      nextCliffGb: null,
      cliffDeltaMonthly: null,
      isAmortizedOnce: false,
    };
  }

  const gb = Math.max(1, input.storageGb);
  const seats = Math.max(1, input.seats);
  const cycleMult =
    input.cycle === "monthly" && p.hasPublishedMonthly && p.annualDiscountPct > 0
      ? 1 / (1 - p.annualDiscountPct / 100)
      : 1;

  const { tier, index } = pickTier(p.tiers, gb);
  let monthlyUsd = 0;
  let isAmortizedOnce = false;

  if (p.mode === "usage-gb") {
    monthlyUsd = gb * p.extraGbMo;
  } else if (p.mode === "once") {
    monthlyUsd = (tier.annualMonthlyUsd * Math.max(1, seats)) / 12;
    isAmortizedOnce = true;
  } else if (p.mode === "seat-tier") {
    const overGb = Math.max(0, gb - tier.maxGb * seats);
    monthlyUsd = (tier.annualMonthlyUsd * seats + overGb * p.extraGbMo) * cycleMult;
  } else if (p.mode === "storage-addon") {
    const overGb = Math.max(0, gb - tier.maxGb);
    const overSeats = Math.max(0, seats - tier.seatsIncluded);
    monthlyUsd = (tier.annualMonthlyUsd + overGb * p.extraGbMo + overSeats * p.extraSeatMo) * cycleMult;
  } else {
    // "tier" or "flat"
    const overSeats = Math.max(0, seats - tier.seatsIncluded);
    monthlyUsd = (tier.annualMonthlyUsd + overSeats * p.extraSeatMo) * cycleMult;
  }

  const roundedMo = round2(monthlyUsd);
  let nextCliffGb: number | null = null;
  let cliffDeltaMonthly: number | null = null;
  if (p.mode !== "usage-gb" && p.mode !== "once" && index < p.tiers.length - 1) {
    const nextTier = p.tiers[index + 1];
    nextCliffGb = tier.maxGb;
    const nextOverSeats = Math.max(0, seats - nextTier.seatsIncluded);
    const nextMo = (p.mode === "seat-tier" ? nextTier.annualMonthlyUsd * seats : nextTier.annualMonthlyUsd + nextOverSeats * p.extraSeatMo) * cycleMult;
    cliffDeltaMonthly = round2(nextMo - monthlyUsd);
  }

  return {
    monthlyUsd: roundedMo,
    annualUsd: round2(roundedMo * 12),
    tierCapGb: tier.maxGb,
    seatsIncluded: tier.seatsIncluded,
    nextCliffGb,
    cliffDeltaMonthly,
    isAmortizedOnce,
  };
}

export function computeMedianMonthly(input: EstimatorInput): number {
  const vals = commercialItems
    .map((it) => estimateToolCost(it, input)?.monthlyUsd ?? null)
    .filter((v): v is number => v !== null && v > 0)
    .sort((a, b) => a - b);
  if (vals.length === 0) return 0;
  const mid = Math.floor(vals.length / 2);
  return vals.length % 2 === 0 ? round2((vals[mid - 1] + vals[mid]) / 2) : vals[mid];
}

export interface StorageBenchmarkCard {
  gb: number;
  label: string;
  medianUsd: number;
  cheapestName: string;
  cheapestUsd: number;
}

export function buildStorageBenchmarks(seats = 5, cycle: BillingCycle = "annual"): StorageBenchmarkCard[] {
  return [100, 500, 1000, 5000].map((gb) => {
    const inp: EstimatorInput = { storageGb: gb, seats, cycle };
    const ranked = commercialItems
      .filter((it) => it.category === "dam-library" || it.category === "media-transform" || it.category === "file-delivery")
      .map((it) => ({ name: it.name, usd: estimateToolCost(it, inp)?.monthlyUsd ?? 0 }))
      .filter((x) => x.usd > 0)
      .sort((a, b) => a.usd - b.usd);
    const vals = ranked.map((x) => x.usd);
    const mid = Math.floor(vals.length / 2);
    const medianUsd = vals.length === 0 ? 0 : vals.length % 2 === 0 ? round2((vals[mid - 1] + vals[mid]) / 2) : vals[mid];
    return {
      gb,
      label: formatStorage(gb),
      medianUsd,
      cheapestName: ranked[0]?.name ?? "—",
      cheapestUsd: ranked[0]?.usd ?? 0,
    };
  });
}
