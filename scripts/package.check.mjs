import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { verifyPackage } from "./package.mjs";

const bytes = readFileSync(
  new URL("../examples/line-count.js", import.meta.url),
);
const sample = JSON.parse(bytes.toString().split("\n")[0].slice(3));
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const entry = { ...sample, sha256: sha256(bytes) };
test("validates without evaluating the submission", () => {
  verifyPackage(entry, bytes);
  const throwing = Buffer.from(
    "// " + JSON.stringify(sample) + "\nthrow new Error()",
  );
  verifyPackage({ ...entry, sha256: sha256(throwing) }, throwing);
});
test("rejects mismatched headers, content changes and oversized packages", () => {
  assert.throws(
    () => verifyPackage({ ...entry, id: "other.test" }, bytes),
    /Header/,
  );
  assert.throws(
    () => verifyPackage(entry, Buffer.concat([bytes, Buffer.from(" ")])),
    /SHA/,
  );
  assert.throws(() => verifyPackage(entry, Buffer.alloc(262145)), /too large/);
});
