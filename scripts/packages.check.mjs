import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyIndex, validateEntry, verifyArchive } from "./signed.ts";

const raw = readFileSync(
  new URL("../registry/packages.json", import.meta.url),
  "utf8",
);
test("verify the complete signed catalog and reject tampering", async () => {
  const index = await verifyIndex(raw);
  assert.equal((await verifyIndex(raw, index)).sequence, index.sequence);
  for (const change of [
    { sequence: index.sequence + 1 },
    { payload: " " },
    { signature: "A".repeat(88) },
  ]) {
    await assert.rejects(
      verifyIndex(JSON.stringify({ ...JSON.parse(raw), ...change })),
    );
  }
  await assert.rejects(
    verifyIndex(raw, { ...index, sequence: index.sequence + 1 }),
  );
  for (const row of index.entries) {
    assert.throws(() => validateEntry({ ...row, url: "../file.clpx" }));
    assert.throws(() => validateEntry({ ...row, permissions: ["network"] }));
    await assert.rejects(verifyArchive(index, row, new Uint8Array(1)));
  }
});
