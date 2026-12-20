import assert from "node:assert/strict";
import test from "node:test";
import { inflateRawSync } from "node:zlib";
import { buildAssetWorkbook } from "../src/lib/workbook";

function readZipText(buf: Uint8Array): Record<string, string> {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const dec = new TextDecoder("utf-8");
  const out: Record<string, string> = {};
  let off = 0;
  while (off + 30 <= buf.byteLength && view.getUint32(off, true) === 0x04034b50) {
    const method = view.getUint16(off + 8, true);
    const compSize = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(buf.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.subarray(dataStart, dataStart + compSize);
    out[name] = method === 8 ? dec.decode(inflateRawSync(raw)) : dec.decode(raw);
    off = dataStart + compSize;
  }
  return out;
}

test("sample workbook generates valid PK zip container", () => {
  const bytes = buildAssetWorkbook({ sampleOnly: true, storageGb: 1000, seats: 5, cycle: "annual" });
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.ok(bytes.length > 4000);
});

test("full workbook contains all 5 sheet XML parts and scales above sample", () => {
  const sample = buildAssetWorkbook({ sampleOnly: true, storageGb: 1000, seats: 5, cycle: "annual" });
  const full = buildAssetWorkbook({ sampleOnly: false, storageGb: 2000, seats: 10, cycle: "monthly" });
  assert.ok(full.length > sample.length);
  const files = readZipText(full);
  for (let i = 1; i <= 5; i++) {
    assert.ok(`xl/worksheets/sheet${i}.xml` in files, `Missing sheet${i}`);
  }
});

test("workbook embeds live storage and seat references", () => {
  const full = buildAssetWorkbook({ sampleOnly: false, storageGb: 500, seats: 3, cycle: "annual" });
  const files = readZipText(full);
  assert.ok(files["xl/workbook.xml"]?.includes("Overview &amp; Inputs"));
  assert.ok(files["xl/workbook.xml"]?.includes("Commercial Rate Cards"));
  assert.ok(files["xl/worksheets/sheet1.xml"]?.includes("MEDIAN("));
  assert.ok(files["xl/worksheets/sheet2.xml"]?.includes("Overview &amp; Inputs"));
});
