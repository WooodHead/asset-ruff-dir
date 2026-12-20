import assert from "node:assert/strict";
import test from "node:test";
import { createApi, type Env } from "../src/worker/api";

function mockEnv(): Env {
  const stmt = {
    bind() { return stmt; },
    async all() { return { results: [] }; },
    async run() { return { success: true }; },
    async first() { return null; },
  };
  return {
    DB: { prepare: () => stmt } as unknown as D1Database,
    SITE_STAGE: "local",
  };
}

const ctx = { waitUntil() {}, passThroughOnException() {} } as unknown as ExecutionContext;

test("health returns catalog counts", async () => {
  const api = createApi();
  const res = await api.fetch(new Request("https://assetruff.windseed.app/api/health"), mockEnv(), ctx);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(body.ok, true);
  assert.equal(body.productId, "asset-ruff-dir");
  assert.ok(body.count >= 150);
  assert.ok(body.priced >= 60);
});

test("empty logout accepted while cross-site POST rejected", async () => {
  const api = createApi();
  const bad = await api.fetch(
    new Request("https://assetruff.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://evil.example" },
    }),
    mockEnv(),
    ctx,
  );
  assert.equal(bad.status, 403);

  const ok = await api.fetch(
    new Request("https://assetruff.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://assetruff.windseed.app", "Content-Length": "0" },
    }),
    mockEnv(),
    ctx,
  );
  assert.equal(ok.status, 200);
});

test("protected routes require auth", async () => {
  const api = createApi();
  const exp = await api.fetch(new Request("https://assetruff.windseed.app/api/export/workbook"), mockEnv(), ctx);
  assert.equal(exp.status, 401);
  const sub = await api.fetch(new Request("https://assetruff.windseed.app/api/submissions"), mockEnv(), ctx);
  assert.equal(sub.status, 401);
  const pre = await api.fetch(new Request("https://assetruff.windseed.app/api/presets"), mockEnv(), ctx);
  assert.equal(pre.status, 401);
});

test("sample workbook returns valid xlsx bytes", async () => {
  const api = createApi();
  const res = await api.fetch(new Request("https://assetruff.windseed.app/api/export/sample"), mockEnv(), ctx);
  assert.equal(res.status, 200);
  const buf = new Uint8Array(await res.arrayBuffer());
  assert.equal(buf[0], 0x50); // PK zip magic
  assert.equal(buf[1], 0x4b);
});
