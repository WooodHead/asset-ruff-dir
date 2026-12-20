import type { BillingModel, CategoryId } from "./catalog";

const CAT_LABELS: Record<string, Record<CategoryId, string>> = {
  en: {
    "dam-library": "DAM Libraries",
    "brand-portal": "Brand Portals",
    "creative-review": "Creative Review",
    "media-transform": "Media Transform",
    "product-content": "Product Content",
    "file-delivery": "File Delivery",
  },
  zh: {
    "dam-library": "数字资产库",
    "brand-portal": "品牌门户",
    "creative-review": "创意审校",
    "media-transform": "媒体处理分发",
    "product-content": "商品资料管理",
    "file-delivery": "大文件交付",
  },
};

export function categoryLabel(cat: CategoryId, locale: string): string {
  return (CAT_LABELS[locale === "zh" || locale === "zh-tw" ? "zh" : "en"] ?? CAT_LABELS.en)[cat] ?? cat;
}

export function billingLabel(bm: BillingModel, locale: string): string {
  const isZh = locale === "zh" || locale === "zh-tw";
  const map: Record<BillingModel, [string, string]> = {
    subscription: ["Subscription", "订阅制"],
    usage: ["Pay-as-you-go", "按用量计费"],
    "one-time": ["One-time license", "一次性买断"],
    "open-source": ["Open-source", "开源自托管"],
    "enterprise-quote": ["Custom quote", "按需询价"],
  };
  return isZh ? map[bm][1] : map[bm][0];
}
