import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cpSync,
  mkdirSync,
  mkdtempDisposableSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { generate, readEntries } from "./index.mjs";
import { pack } from "./text.ts";
import { registry } from "./catalog.ts";

const sample = JSON.parse(
  readFileSync("plugins/example.line-count/manifest.json"),
);
function fixture(t) {
  const tmp = mkdtempDisposableSync(join(tmpdir(), "market-"));
  t.after(() => tmp.remove());
  for (const dir of ["plugins", "examples"])
    cpSync(dir, join(tmp.path, dir), { recursive: true });
  generate(tmp.path);
  return tmp.path;
}
function submit(root, version, url) {
  const manifest = {
    id: "alpha.test",
    name: "Test",
    version,
    apiVersion: 1,
    permissions: ["selectedText"],
  };
  const script = pack(manifest, "(x) => x");
  const row = {
    ...manifest,
    url,
    publisher: "alpha",
    sha256: createHash("sha256").update(script).digest("hex"),
  };
  const dir = join(root, "plugins", row.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "manifest.json"),
    JSON.stringify(row, null, 2) + "\n",
  );
  writeFileSync(join(dir, url), script);
}
test("accepts multiple verified packages in ID order and is reproducible", (t) => {
  const root = fixture(t);
  submit(root, "1.0.0", "alpha.js");
  generate(root);
  generate(root);
  const rows = JSON.parse(readFileSync(join(root, "registry/index.json")));
  assert.deepEqual(rows, readEntries(root));
  assert.equal(rows[0].id, "alpha.test");
  assert.ok(readFileSync(join(root, "registry/alpha.js")).length);
});
test("rejects changed versions, namespace, paths and collisions", () => {
  for (const change of [
    { url: "other.js" },
    { version: "0.0.0" },
    { publisher: "other" },
    { sha256: "0".repeat(64) },
    { url: "../x.js", version: "2.0.0" },
  ])
    assert.throws(() => registry([{ ...sample, ...change }], [sample]));
  assert.throws(() => registry([sample, { ...sample, id: "example.other" }]));
  registry([{ ...sample, version: "4294967295.0.0" }], [sample]);
  assert.deepEqual(registry([], [sample]), []);
});
test("fails before publishing a corrupt package or replacing the index", (t) => {
  const root = fixture(t);
  const index = join(root, "registry/index.json");
  const before = readFileSync(index);
  submit(root, "2.0.0", "alpha.js");
  writeFileSync(join(root, "plugins/alpha.test/alpha.js"), "changed");
  assert.throws(() => generate(root), /SHA/);
  assert.deepEqual(readFileSync(index), before);
  submit(root, "2.0.0", "alpha.js");
  generate(root);
  submit(root, "1.0.0", "alpha.js");
  assert.throws(() => generate(root), /Invalid catalog/);
  submit(root, "3.0.0", "alpha.js");
  assert.throws(() => generate(root), /new filename/);
});
test("rejects output links", (t) => {
  const root = fixture(t);
  submit(root, "1.0.0", "alpha.js");
  symlinkSync(
    join(root, "registry/index.json"),
    join(root, "registry/alpha.js"),
  );
  assert.throws(() => generate(root), /Invalid input/);
});
