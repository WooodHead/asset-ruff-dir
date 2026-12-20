import type { BillingCycle } from "../lib/catalog";

export interface ComparePair { slug: string; a: string; b: string; }
export interface BudgetScenario { slug: string; titleEn: string; titleZh: string; storageGb: number; seats: number; cycle: BillingCycle; }
export interface GuideMeta { slug: string; titleEn: string; titleZh: string; descEn: string; descZh: string; readMin: number; published: string; }

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "air-vs-dash", a: "air", b: "dash" },
  { slug: "air-vs-filecamp", a: "air", b: "filecamp" },
  { slug: "air-vs-stockpress", a: "air", b: "stockpress" },
  { slug: "air-vs-playbook", a: "air", b: "playbook" },
  { slug: "dash-vs-filecamp", a: "dash", b: "filecamp" },
  { slug: "dash-vs-stockpress", a: "dash", b: "stockpress" },
  { slug: "dash-vs-iconik", a: "dash", b: "iconik" },
  { slug: "filecamp-vs-stockpress", a: "filecamp", b: "stockpress" },
  { slug: "playbook-vs-dropmark", a: "playbook", b: "dropmark" },
  { slug: "playbook-vs-eagle", a: "playbook", b: "eagle" },
  { slug: "pixieset-vs-pic-time", a: "pixieset", b: "pic-time" },
  { slug: "pixieset-vs-smugmug", a: "pixieset", b: "smugmug" },
  { slug: "smugmug-vs-pic-time", a: "smugmug", b: "pic-time" },
  { slug: "zeroheight-vs-supernova", a: "zeroheight", b: "supernova" },
  { slug: "zeroheight-vs-lingo", a: "zeroheight", b: "lingo" },
  { slug: "lingo-vs-marq", a: "lingo", b: "marq" },
  { slug: "pitch-vs-beautiful-ai", a: "pitch", b: "beautiful-ai" },
  { slug: "marq-vs-pitch", a: "marq", b: "pitch" },
  { slug: "pageproof-vs-approval-studio", a: "pageproof", b: "approval-studio" },
  { slug: "pageproof-vs-markup-io", a: "pageproof", b: "markup-io" },
  { slug: "reviewstudio-vs-wipster", a: "reviewstudio", b: "wipster" },
  { slug: "reviewstudio-vs-krock-io", a: "reviewstudio", b: "krock-io" },
  { slug: "proofhub-vs-bugherd", a: "proofhub", b: "bugherd" },
  { slug: "hightail-vs-ruttl", a: "hightail", b: "ruttl" },
  { slug: "cloudinary-vs-imgix", a: "cloudinary", b: "imgix" },
  { slug: "cloudinary-vs-uploadcare", a: "cloudinary", b: "uploadcare" },
  { slug: "uploadcare-vs-filestack", a: "uploadcare", b: "filestack" },
  { slug: "gumlet-vs-bytescale", a: "gumlet", b: "bytescale" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "dam-100gb-solo-annual", titleEn: "100 GB · 1 seat · Annual", titleZh: "100 GB · 1 席位 · 年付", storageGb: 100, seats: 1, cycle: "annual" },
  { slug: "dam-100gb-team5-annual", titleEn: "100 GB · 5 seats · Annual", titleZh: "100 GB · 5 席位 · 年付", storageGb: 100, seats: 5, cycle: "annual" },
  { slug: "dam-100gb-team10-annual", titleEn: "100 GB · 10 seats · Annual", titleZh: "100 GB · 10 席位 · 年付", storageGb: 100, seats: 10, cycle: "annual" },
  { slug: "dam-100gb-team5-monthly", titleEn: "100 GB · 5 seats · Monthly", titleZh: "100 GB · 5 席位 · 月付", storageGb: 100, seats: 5, cycle: "monthly" },
  { slug: "dam-250gb-team5-annual", titleEn: "250 GB · 5 seats · Annual", titleZh: "250 GB · 5 席位 · 年付", storageGb: 250, seats: 5, cycle: "annual" },
  { slug: "dam-500gb-solo-annual", titleEn: "500 GB · 1 seat · Annual", titleZh: "500 GB · 1 席位 · 年付", storageGb: 500, seats: 1, cycle: "annual" },
  { slug: "dam-500gb-team3-annual", titleEn: "500 GB · 3 seats · Annual", titleZh: "500 GB · 3 席位 · 年付", storageGb: 500, seats: 3, cycle: "annual" },
  { slug: "dam-500gb-team5-annual", titleEn: "500 GB · 5 seats · Annual", titleZh: "500 GB · 5 席位 · 年付", storageGb: 500, seats: 5, cycle: "annual" },
  { slug: "dam-500gb-team10-annual", titleEn: "500 GB · 10 seats · Annual", titleZh: "500 GB · 10 席位 · 年付", storageGb: 500, seats: 10, cycle: "annual" },
  { slug: "dam-500gb-team15-annual", titleEn: "500 GB · 15 seats · Annual", titleZh: "500 GB · 15 席位 · 年付", storageGb: 500, seats: 15, cycle: "annual" },
  { slug: "dam-500gb-team5-monthly", titleEn: "500 GB · 5 seats · Monthly", titleZh: "500 GB · 5 席位 · 月付", storageGb: 500, seats: 5, cycle: "monthly" },
  { slug: "dam-1tb-solo-annual", titleEn: "1 TB · 1 seat · Annual", titleZh: "1 TB · 1 席位 · 年付", storageGb: 1000, seats: 1, cycle: "annual" },
  { slug: "dam-1tb-team3-annual", titleEn: "1 TB · 3 seats · Annual", titleZh: "1 TB · 3 席位 · 年付", storageGb: 1000, seats: 3, cycle: "annual" },
  { slug: "dam-1tb-team5-annual", titleEn: "1 TB · 5 seats · Annual", titleZh: "1 TB · 5 席位 · 年付", storageGb: 1000, seats: 5, cycle: "annual" },
  { slug: "dam-1tb-team10-annual", titleEn: "1 TB · 10 seats · Annual", titleZh: "1 TB · 10 席位 · 年付", storageGb: 1000, seats: 10, cycle: "annual" },
  { slug: "dam-1tb-team25-annual", titleEn: "1 TB · 25 seats · Annual", titleZh: "1 TB · 25 席位 · 年付", storageGb: 1000, seats: 25, cycle: "annual" },
  { slug: "dam-1tb-team5-monthly", titleEn: "1 TB · 5 seats · Monthly", titleZh: "1 TB · 5 席位 · 月付", storageGb: 1000, seats: 5, cycle: "monthly" },
  { slug: "dam-2tb-team5-annual", titleEn: "2 TB · 5 seats · Annual", titleZh: "2 TB · 5 席位 · 年付", storageGb: 2000, seats: 5, cycle: "annual" },
  { slug: "dam-2tb-team10-annual", titleEn: "2 TB · 10 seats · Annual", titleZh: "2 TB · 10 席位 · 年付", storageGb: 2000, seats: 10, cycle: "annual" },
  { slug: "dam-2tb-team10-monthly", titleEn: "2 TB · 10 seats · Monthly", titleZh: "2 TB · 10 席位 · 月付", storageGb: 2000, seats: 10, cycle: "monthly" },
  { slug: "dam-5tb-team5-annual", titleEn: "5 TB · 5 seats · Annual", titleZh: "5 TB · 5 席位 · 年付", storageGb: 5000, seats: 5, cycle: "annual" },
  { slug: "dam-5tb-team10-annual", titleEn: "5 TB · 10 seats · Annual", titleZh: "5 TB · 10 席位 · 年付", storageGb: 5000, seats: 10, cycle: "annual" },
  { slug: "dam-5tb-team25-annual", titleEn: "5 TB · 25 seats · Annual", titleZh: "5 TB · 25 席位 · 年付", storageGb: 5000, seats: 25, cycle: "annual" },
  { slug: "dam-5tb-team25-monthly", titleEn: "5 TB · 25 seats · Monthly", titleZh: "5 TB · 25 席位 · 月付", storageGb: 5000, seats: 25, cycle: "monthly" },
];

export const GUIDES: GuideMeta[] = [
  { slug: "dam-storage-cliffs-and-tb-pricing-2026", titleEn: "DAM Storage Cliffs & TB Pricing Guide (2026)", titleZh: "2026 数字资产库存储升档与 TB 计费指南", descEn: "How flat unlimited-seat plans compare against per-GB overage and per-member storage bundles from 100 GB to 5 TB.", descZh: "对比不限席位套餐、按 GB 超额计费和按人捆绑容量方案在 100 GB 到 5 TB 的真实成本差异。", readMin: 8, published: "2026-12-20" },
  { slug: "creative-review-and-brand-portal-seat-math-2026", titleEn: "Creative Review & Brand Portal Seat Pricing (2026)", titleZh: "2026 创意审校与品牌门户席位费用对比", descEn: "Why proofing suites diverge sharply between flat team caps and per-editor pricing once external reviewers join.", descZh: "拆解审校工具和品牌门户在团队人数上升后，按人数计费和固定月费的真实差距。", readMin: 7, published: "2026-12-20" },
  { slug: "open-source-dam-and-photo-stack-tco-2026", titleEn: "Self-Hosted Open-Source DAM & Media Stack TCO (2026)", titleZh: "2026 开源自托管数字资产与媒体工具成本指南", descEn: "License matrix (MIT, Apache-2.0, MPL-2.0, GPL, AGPL) and realistic monthly hosting costs across 31 active GitHub repos.", descZh: "整理 31 个活跃开源项目的许可证差异与自建服务器月度开销，附带常用替代方案。", readMin: 9, published: "2026-12-20" },
  { slug: "dam-procurement-rfp-and-media-api-guide-2026", titleEn: "B2B DAM Procurement RFP & Media API Guide (2026)", titleZh: "2026 企业数字资产采购清单与媒体接口选型", descEn: "Practical checklist for media transformation APIs, high-speed file delivery, and vendor renewal negotiation.", descZh: "面向设计团队和采购人员的选型清单，涵盖媒体接口、大文件交付和续约核对要点。", readMin: 8, published: "2026-12-20" },
];
