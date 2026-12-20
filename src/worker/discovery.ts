import { hasBlockedDiscoveryTerm } from "../lib/shared-kit/directory-core";

export interface DiscoveredDamTool {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
  status: string;
}

const RELEVANT = /\b(digital[\s-]?asset|dam\b|photo[\s-]?library|photo[\s-]?gallery|media[\s-]?library|brand[\s-]?portal|design[\s-]?system|image[\s-]?proxy|image[\s-]?optim|product[\s-]?information|pim\b|file[\s-]?sharing|file[\s-]?transfer|creative[\s-]?review)\b/i;
const EXCLUDE = /\b(medical|patient|hospital|clinic|doctor|dental|hipaa|crack|bypass|captcha|crypto|trading[\s-]?bot|gambling|casino|porn|scrape|scraper|crawler|malware|ransomware|piracy|torrent)\b/i;

export async function recentDiscovered(db: D1Database): Promise<DiscoveredDamTool[]> {
  const res = await db
    .prepare(
      `SELECT slug, name, website, topic, stars, source_updated_at AS sourceUpdatedAt, status
       FROM discovered_dam_tools
       WHERE status = 'auto_indexed'
       ORDER BY discovered_at DESC, stars DESC
       LIMIT 18`,
    )
    .all<DiscoveredDamTool>()
    .catch(() => ({ results: [] }));
  return res.results ?? [];
}

export async function discoverOpenSourceDamTools(db: D1Database): Promise<number> {
  const day = new Date().toISOString().slice(0, 10);
  const run = await db
    .prepare(`SELECT day, finished_at, attempts FROM discovery_runs WHERE day = ?`)
    .bind(day)
    .first<{ day: string; finished_at: number | null; attempts: number }>()
    .catch(() => null);
  if (run?.finished_at || (run?.attempts ?? 0) >= 3) return 0;

  await db
    .prepare(
      `INSERT INTO discovery_runs (day, started_at, attempts) VALUES (?, unixepoch(), 1)
       ON CONFLICT(day) DO UPDATE SET attempts = attempts + 1`,
    )
    .bind(day)
    .run()
    .catch(() => {});

  const queries = [
    "digital asset management stars:>80",
    "self-hosted photo gallery stars:>500",
    "product information management open source stars:>80",
  ];
  const collected: Array<{
    full_name?: string;
    name?: string;
    html_url?: string;
    description?: string;
    stargazers_count?: number;
    pushed_at?: string;
    archived?: boolean;
    fork?: boolean;
  }> = [];

  for (const q of queries) {
    try {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=updated&per_page=10`;
      const res = await fetch(url, {
        headers: {
          "User-Agent": "AssetRuff/1.0 (https://assetruff.windseed.app)",
          Accept: "application/vnd.github+json",
        },
      });
      if (!res.ok) continue;
      const body = (await res.json()) as { items?: typeof collected };
      if (Array.isArray(body.items)) collected.push(...body.items);
    } catch {
      // Ignore upstream transient errors and keep remaining queries.
    }
  }
  if (collected.length === 0) return 0;

  let saved = 0;
  for (const repo of collected) {
    if (repo.archived || repo.fork || !repo.html_url || !repo.full_name || !repo.name) continue;
    const desc = (repo.description ?? "").trim();
    const hay = `${repo.full_name} ${desc}`;
    if (!RELEVANT.test(hay) || EXCLUDE.test(hay) || hasBlockedDiscoveryTerm(hay)) continue;
    const slug = repo.full_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64);
    const updated = (repo.pushed_at ?? day).slice(0, 10);
    await db
      .prepare(
        `INSERT INTO discovered_dam_tools (slug, name, website, topic, stars, source_updated_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'auto_indexed')
         ON CONFLICT(slug) DO UPDATE SET stars = excluded.stars, source_updated_at = excluded.source_updated_at`,
      )
      .bind(slug, repo.name, repo.html_url, desc.slice(0, 140), repo.stargazers_count ?? 0, updated)
      .run()
      .catch(() => {});
    saved++;
  }

  await db
    .prepare(`UPDATE discovery_runs SET finished_at = unixepoch(), result_count = ? WHERE day = ?`)
    .bind(saved, day)
    .run()
    .catch(() => {});
  return saved;
}
