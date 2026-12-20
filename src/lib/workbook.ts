import { commercialItems, ossItems, type BillingCycle } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export interface WorkbookParams {
  sampleOnly: boolean;
  storageGb: number;
  seats: number;
  cycle: BillingCycle;
}

const t = (v: string | number, s?: number): Cell => (s !== undefined ? { v, s } : { v });
const f = (formula: string, s?: number): Cell => (s !== undefined ? { f: formula, s } : { f: formula });

export function buildAssetWorkbook(params: WorkbookParams): Uint8Array {
  const chosenCommercial = params.sampleOnly ? commercialItems.slice(0, 10) : commercialItems;
  const chosenOss = params.sampleOnly ? ossItems.slice(0, 6) : ossItems;
  const startRow = 5;
  const endRow = startRow + chosenCommercial.length - 1;
  const ossEnd = startRow + chosenOss.length - 1;

  // Sheet 1: Overview & Inputs
  const s1: Cell[][] = [
    [t("AssetRuff — DAM, Brand Portal & Creative Review Pricing Workbook (2026)", 1), t("", 1), t("", 1)],
    [t(params.sampleOnly ? "FREE SAMPLE EDITION (10 commercial + 6 OSS tools)" : `PRO FULL EDITION (${chosenCommercial.length} commercial + ${chosenOss.length} OSS tools)`)],
    [t("Model Inputs (Edit values to recalculate all sheets)", 4), t("Value", 4), t("Notes", 4)],
    [t("Storage Capacity (GB)", 0), t(params.storageGb), t("Enter 100, 500, 1000 (1 TB), 2000 (2 TB), 5000 (5 TB)")],
    [t("Team Seats / Collaborators", 0), t(params.seats), t("Enter 1 to 500")],
    [t("Billing Cycle (annual / monthly)", 0), t(params.cycle), t("Applies published annual discounts")],
    [],
    [t("Live Portfolio Summary", 1), t("Value", 1), t("Notes", 1)],
    [t("Commercial Tools Included"), f(`COUNTA('Commercial Rate Cards'!A${startRow}:A${endRow})`), t("Verbatim 2026 USD vendor rate cards")],
    [t("Open-Source Tools Included"), f(`COUNTA('Open-Source Self-Hosted'!A${startRow}:A${ossEnd})`), t("Active GitHub repos, raw license verified")],
    [t("Median Monthly Estimate (USD)"), f(`MEDIAN('Commercial Rate Cards'!U${startRow}:U${endRow})`, 3), t("Across all commercial tools in sheet")],
    [t("Lowest Monthly Estimate (USD)"), f(`MIN('Commercial Rate Cards'!U${startRow}:U${endRow})`, 2), t("Lowest estimated platform at current scale")],
    [t("Highest Monthly Estimate (USD)"), f(`MAX('Commercial Rate Cards'!U${startRow}:U${endRow})`, 2), t("Highest estimated platform at current scale")],
    [t("Average Annual Spend (USD)"), f(`AVERAGE('Commercial Rate Cards'!V${startRow}:V${endRow})`, 2), t("12-month equivalent spend")],
    [],
    [t("Disclaimer", 4), t("Public vendor list pricing for budget estimation only. Confirm final tax, overage GB, CDN egress, and seats on official invoices.")],
  ];

  // Sheet 2: Commercial Rate Cards (Columns A..X, exact parity with estimateToolCost)
  const s2: Cell[][] = [
    [t("AssetRuff — Commercial Rate Cards & Live Cost Model (2026 USD)", 1)],
    [t("Linked to 'Overview & Inputs' cells B4 (Storage GB), B5 (Seats), B6 (Billing Cycle).")],
    [],
    [
      "Platform", "Category", "Mode",
      "T1 GB", "T1 $/mo", "T1 Seats",
      "T2 GB", "T2 $/mo", "T2 Seats",
      "T3 GB", "T3 $/mo", "T3 Seats",
      "T4 GB", "T4 $/mo", "T4 Seats",
      "Extra Seat $/mo", "Extra GB $/mo",
      "Annual Disc %", "Monthly Pub", "Unused",
      "Est Monthly USD", "Est Annual USD", "Plan Summary", "Verified",
    ].map((h) => t(h, 1)),
  ];

  chosenCommercial.forEach((item, idx) => {
    const r = startRow + idx;
    const p = item.pricing!;
    const tiers = [0, 1, 2, 3].map((i) => p.tiers[i] ?? { maxGb: 0, annualMonthlyUsd: 0, seatsIncluded: 0 });
    const gbRef = `'Overview & Inputs'!$B$4`;
    const seatRef = `'Overview & Inputs'!$B$5`;
    const cycRef = `'Overview & Inputs'!$B$6`;

    const selGb = `IF(${gbRef}<=D${r},D${r},IF(AND(G${r}>0,${gbRef}<=G${r}),G${r},IF(AND(J${r}>0,${gbRef}<=J${r}),J${r},IF(M${r}>0,M${r},IF(J${r}>0,J${r},IF(G${r}>0,G${r},D${r}))))))`;
    const selPrice = `IF(${gbRef}<=D${r},E${r},IF(AND(G${r}>0,${gbRef}<=G${r}),H${r},IF(AND(J${r}>0,${gbRef}<=J${r}),K${r},IF(N${r}>0,N${r},IF(K${r}>0,K${r},IF(H${r}>0,H${r},E${r}))))))`;
    const selSeats = `IF(${gbRef}<=D${r},F${r},IF(AND(G${r}>0,${gbRef}<=G${r}),I${r},IF(AND(J${r}>0,${gbRef}<=J${r}),L${r},IF(N${r}>0,O${r},IF(K${r}>0,L${r},IF(H${r}>0,I${r},F${r}))))))`;
    const cycMult = `IF(AND(${cycRef}="monthly",S${r}=1,R${r}>0),1/(1-R${r}/100),1)`;

    const estMoFormula = `ROUND(IF(C${r}="usage-gb",${gbRef}*Q${r},IF(C${r}="once",((${selPrice})*MAX(1,${seatRef}))/12,IF(C${r}="seat-tier",((${selPrice})*${seatRef}+MAX(0,${gbRef}-(${selGb})*${seatRef})*Q${r})*${cycMult},IF(C${r}="storage-addon",((${selPrice})+MAX(0,${gbRef}-(${selGb}))*Q${r}+MAX(0,${seatRef}-(${selSeats}))*P${r})*${cycMult},((${selPrice})+MAX(0,${seatRef}-(${selSeats}))*P${r})*${cycMult})))),2)`;
    const estYrFormula = `ROUND(U${r}*12,2)`;

    s2.push([
      t(item.name), t(item.category), t(p.mode),
      t(tiers[0].maxGb), t(tiers[0].annualMonthlyUsd, 2), t(tiers[0].seatsIncluded),
      t(tiers[1].maxGb), t(tiers[1].annualMonthlyUsd, 2), t(tiers[1].seatsIncluded),
      t(tiers[2].maxGb), t(tiers[2].annualMonthlyUsd, 2), t(tiers[2].seatsIncluded),
      t(tiers[3].maxGb), t(tiers[3].annualMonthlyUsd, 2), t(tiers[3].seatsIncluded),
      t(p.extraSeatMo, 2), t(p.extraGbMo),
      t(p.annualDiscountPct), t(p.hasPublishedMonthly ? 1 : 0), t(0),
      f(estMoFormula, 3), f(estYrFormula, 2), t(p.priceLabel), t(p.verified),
    ]);
  });

  // Sheet 3: Storage TB Cliff Model (100 GB -> 500 GB -> 1 TB -> 5 TB)
  const s3: Cell[][] = [
    [t("Storage Capacity Cliff Comparison (Annual Equivalent Monthly USD)", 1)],
    [t("Shows jump from 100 GB to 500 GB, 1 TB (1,000 GB), and 5 TB (5,000 GB) at current seat input.")],
    [],
    ["Platform", "Mode", "100 GB $/mo", "500 GB $/mo", "1 TB $/mo", "5 TB $/mo", "Jump 100G->5T", "Jump %"].map((h) => t(h, 1)),
  ];
  chosenCommercial.forEach((_item, idx) => {
    const r = startRow + idx;
    const ref = (gb: number) => {
      const sg = `IF(${gb}<='Commercial Rate Cards'!D${r},'Commercial Rate Cards'!D${r},IF(AND('Commercial Rate Cards'!G${r}>0,${gb}<='Commercial Rate Cards'!G${r}),'Commercial Rate Cards'!G${r},IF(AND('Commercial Rate Cards'!J${r}>0,${gb}<='Commercial Rate Cards'!J${r}),'Commercial Rate Cards'!J${r},IF('Commercial Rate Cards'!M${r}>0,'Commercial Rate Cards'!M${r},IF('Commercial Rate Cards'!J${r}>0,'Commercial Rate Cards'!J${r},IF('Commercial Rate Cards'!G${r}>0,'Commercial Rate Cards'!G${r},'Commercial Rate Cards'!D${r}))))))`;
      const sp = `IF(${gb}<='Commercial Rate Cards'!D${r},'Commercial Rate Cards'!E${r},IF(AND('Commercial Rate Cards'!G${r}>0,${gb}<='Commercial Rate Cards'!G${r}),'Commercial Rate Cards'!H${r},IF(AND('Commercial Rate Cards'!J${r}>0,${gb}<='Commercial Rate Cards'!J${r}),'Commercial Rate Cards'!K${r},IF('Commercial Rate Cards'!N${r}>0,'Commercial Rate Cards'!N${r},IF('Commercial Rate Cards'!K${r}>0,'Commercial Rate Cards'!K${r},IF('Commercial Rate Cards'!H${r}>0,'Commercial Rate Cards'!H${r},'Commercial Rate Cards'!E${r}))))))`;
      const ss = `IF(${gb}<='Commercial Rate Cards'!D${r},'Commercial Rate Cards'!F${r},IF(AND('Commercial Rate Cards'!G${r}>0,${gb}<='Commercial Rate Cards'!G${r}),'Commercial Rate Cards'!I${r},IF(AND('Commercial Rate Cards'!J${r}>0,${gb}<='Commercial Rate Cards'!J${r}),'Commercial Rate Cards'!L${r},IF('Commercial Rate Cards'!N${r}>0,'Commercial Rate Cards'!O${r},IF('Commercial Rate Cards'!K${r}>0,'Commercial Rate Cards'!L${r},IF('Commercial Rate Cards'!H${r}>0,'Commercial Rate Cards'!I${r},'Commercial Rate Cards'!F${r}))))))`;
      return `ROUND(IF('Commercial Rate Cards'!C${r}="usage-gb",${gb}*'Commercial Rate Cards'!Q${r},IF('Commercial Rate Cards'!C${r}="once",((${sp})*MAX(1,'Overview & Inputs'!$B$5))/12,IF('Commercial Rate Cards'!C${r}="seat-tier",(${sp})*'Overview & Inputs'!$B$5+MAX(0,${gb}-(${sg})*'Overview & Inputs'!$B$5)*'Commercial Rate Cards'!Q${r},IF('Commercial Rate Cards'!C${r}="storage-addon",(${sp})+MAX(0,${gb}-(${sg}))*'Commercial Rate Cards'!Q${r}+MAX(0,'Overview & Inputs'!$B$5-(${ss}))*'Commercial Rate Cards'!P${r},(${sp})+MAX(0,'Overview & Inputs'!$B$5-(${ss}))*'Commercial Rate Cards'!P${r})))),2)`;
    };
    const cr = 5 + idx;
    s3.push([
      f(`'Commercial Rate Cards'!A${r}`),
      f(`'Commercial Rate Cards'!C${r}`),
      f(ref(100), 2), f(ref(500), 2), f(ref(1000), 2), f(ref(5000), 2),
      f(`ROUND(F${cr}-C${cr},2)`, 3),
      f(`IF(C${cr}>0,ROUND((F${cr}-C${cr})/C${cr}*100,1),0)`),
    ]);
  });

  // Sheet 4: Open-Source Self-Hosted
  const s4: Cell[][] = [
    [t("Verified Active Open-Source DAM, Photo Library & PIM Projects", 1)],
    [t("Self-hosted software carries $0 license fees; add your own VPS/object storage monthly budget.")],
    [],
    ["Project", "Category", "License", "GitHub Stars", "Repository", "License Cost", "VPS + S3 $/mo", "Monthly TCO"].map((h) => t(h, 1)),
  ];
  chosenOss.forEach((item, idx) => {
    const r = startRow + idx;
    const estVps = item.category === "dam-library" || item.category === "product-content" ? 40 : 20;
    s4.push([
      t(item.name), t(item.category), t(item.license), t(item.stars),
      t(item.repo ? `https://github.com/${item.repo}` : item.website),
      t(0, 2), t(estVps, 2), f(`F${r}+G${r}`, 3),
    ]);
  });
  s4.push([t("Average Self-Hosted Stack TCO", 4), t(""), t(""), t(""), t(""), t(""), t(""), f(`ROUND(AVERAGE(H${startRow}:H${ossEnd}),2)`, 3)]);

  // Sheet 5: Procurement RFP Rubric
  const s5: Cell[][] = [
    [t("B2B DAM & Brand Portal Procurement RFP Rubric", 1)],
    [t("Adjust weights (Column B) to score shortlisted platforms (1–5 scale).")],
    [],
    ["Criterion", "Weight %", "Shortlist A (1-5)", "Shortlist B (1-5)", "Shortlist C (1-5)", "A Weighted", "B Weighted", "C Weighted"].map((h) => t(h, 1)),
    [t("Storage TB upgrade predictability"), t(20), t(4), t(3), t(5), f("B5*C5/100"), f("B5*D5/100"), f("B5*E5/100")],
    [t("Unlimited viewer / guest seats"), t(15), t(5), t(3), t(4), f("B6*C6/100"), f("B6*D6/100"), f("B6*E6/100")],
    [t("Public brand portals & CDN links"), t(15), t(4), t(4), t(4), f("B7*C7/100"), f("B7*D7/100"), f("B7*E7/100")],
    [t("Creative proofing & version compare"), t(15), t(4), t(5), t(3), f("B8*C8/100"), f("B8*D8/100"), f("B8*E8/100")],
    [t("Metadata, AI tagging & search"), t(15), t(4), t(4), t(3), f("B9*C9/100"), f("B9*D9/100"), f("B9*E9/100")],
    [t("SSO, permissions & bulk export"), t(20), t(4), t(4), t(5), f("B10*C10/100"), f("B10*D10/100"), f("B10*E10/100")],
    [t("Total Weight / Weighted Score", 4), f("SUM(B5:B10)", 4), t(""), t(""), t(""), f("ROUND(SUM(F5:F10),2)", 4), f("ROUND(SUM(G5:G10),2)", 4), f("ROUND(SUM(H5:H10),2)", 4)],
  ];

  const sheets: Sheet[] = [
    { name: "Overview & Inputs", rows: s1, widths: [38, 22, 46] },
    { name: "Commercial Rate Cards", rows: s2, widths: [20, 17, 13, 9, 9, 8, 9, 9, 8, 9, 9, 8, 9, 9, 8, 12, 12, 10, 9, 8, 15, 15, 28, 12] },
    { name: "Storage TB Cliff Model", rows: s3, widths: [20, 13, 13, 13, 13, 13, 15, 10] },
    { name: "Open-Source Self-Hosted", rows: s4, widths: [20, 17, 12, 12, 34, 15, 17, 16] },
    { name: "Procurement RFP Rubric", rows: s5, widths: [34, 11, 15, 15, 15, 12, 12, 12] },
  ];
  return buildXlsxBytes(sheets);
}
