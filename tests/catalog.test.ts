import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { buildStorageBenchmarks, commercialItems, estimateToolCost, items, itemsBySlug, ossItems } from "../src/lib/catalog";

test("catalog has balanced verified items and 1:1 local media", () => {
  assert.ok(items.length >= 160);
  assert.ok(commercialItems.length >= 35);
  assert.ok(ossItems.length >= 25);

  const root = path.resolve(import.meta.dirname, "..");
  const slugs = new Set(items.map((it) => it.slug));
  assert.equal(slugs.size, items.length);

  for (const it of items) {
    assert.ok(fs.existsSync(path.join(root, "public", it.logo)), `Missing logo ${it.logo}`);
    assert.ok(fs.existsSync(path.join(root, "public", it.preview)), `Missing preview ${it.preview}`);
  }
  const logoFiles = fs.readdirSync(path.join(root, "public/media/items/logos")).filter((f) => f.endsWith(".png"));
  const previewFiles = fs.readdirSync(path.join(root, "public/media/items/previews")).filter((f) => f.endsWith(".jpg"));
  assert.equal(logoFiles.length, items.length);
  assert.equal(previewFiles.length, items.length);
});

test("storage estimator and benchmarks produce sensible monotonic outputs", () => {
  const air = itemsBySlug.air;
  assert.ok(air);
  const at1tb = estimateToolCost(air, { storageGb: 1000, seats: 5, cycle: "annual" })!;
  const at5tb = estimateToolCost(air, { storageGb: 5000, seats: 5, cycle: "annual" })!;
  assert.ok(at5tb.monthlyUsd > at1tb.monthlyUsd);

  const masv = itemsBySlug.masv;
  assert.ok(masv);
  assert.equal(estimateToolCost(masv, { storageGb: 1000, seats: 5, cycle: "annual" })!.monthlyUsd, 250);

  const bench = buildStorageBenchmarks(5, "annual");
  assert.equal(bench.length, 4);
  assert.ok(bench[3].medianUsd >= bench[0].medianUsd);
});

test("collections reference existing catalog slugs", () => {
  assert.equal(COMPARE_PAIRS.length, 28);
  assert.equal(BUDGET_SCENARIOS.length, 24);
  assert.equal(GUIDES.length, 4);
  for (const p of COMPARE_PAIRS) {
    assert.ok(itemsBySlug[p.a], `Missing ${p.a}`);
    assert.ok(itemsBySlug[p.b], `Missing ${p.b}`);
  }
});
