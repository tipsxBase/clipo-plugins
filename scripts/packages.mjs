import { readFileSync } from "node:fs";
import { verifyIndex, signedBase, verifyArchive } from "./signed.ts";

export async function checkPackages(raw) {
  const index = await verifyIndex(raw);
  for (const row of index.entries) {
    const response = await fetch(signedBase + row.url, {
      redirect: "error",
      credentials: "omit",
      signal: AbortSignal.timeout(240000),
    });
    if (response.status !== 200 || !response.body)
      throw Error(row.id + " HTTP " + response.status);
    const bytes = new Uint8Array(row.size);
    let n = 0;
    for await (const chunk of response.body) {
      if (n + chunk.length > row.size) throw Error("size");
      bytes.set(chunk, n);
      n += chunk.length;
    }
    await verifyArchive(index, row, bytes.subarray(0, n));
    console.log("verified", row.url, n, row.sha256);
  }
}
if (import.meta.main)
  await checkPackages(readFileSync("registry/packages.json", "utf8"));
