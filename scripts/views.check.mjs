import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decodeViews, officialViews } from "./views.ts";
import { verifyDownload } from "./views.mjs";

test("only listed official editors are eligible for download", async () => {
  const encode = (rows) => JSON.stringify(rows, null, 2) + "\n";
  assert.deepEqual(
    decodeViews(readFileSync("registry/views.json", "utf8")),
    officialViews,
  );
  assert.deepEqual(decodeViews(encode([])), []);
  const [row] = officialViews;
  assert.throws(() => decodeViews(encode([row, row])));
  for (const patch of [
    { version: "1.0.0" },
    { url: "../other" },
    { permissions: ["selectedText"] },
    { sha256: "0".repeat(64) },
    { id: "clipo.new" },
  ]) {
    assert.throws(() => decodeViews(encode([{ ...row, ...patch }])));
    await assert.rejects(verifyDownload({ ...row, ...patch }), /Unknown/);
  }
});
