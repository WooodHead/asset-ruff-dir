import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://assetruff.windseed.app";

const opts =
  mode === "integration"
    ? [
        "--search-term", "Dash",
        "--card-selector", "article.ar-asset-card",
        "--compare-btn", "Compare",
        "--compare-bar", "Open comparison",
        "--extra-route", "/tools/dash",
        "--notfound-link", "Return to directory",
        "--playwright-path", pw,
      ]
    : [
        "--product-id", "asset-ruff-dir",
        "--brand", "AssetRuff",
        "--routes", "/,/zh,/ja,/de,/compare,/compare/air-vs-dash,/budget,/budget/dam-1tb-team5-annual,/guides,/guides/dam-storage-cliffs-and-tb-pricing-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/air,/tools/dash,/tools/filecamp,/tools/cloudinary",
      ];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
