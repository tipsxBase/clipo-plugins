import { createHash } from "node:crypto";
import { lstatSync, writeFileSync } from "node:fs";
import { officialViews, viewDistribution, viewSize } from "./views.ts";

export async function verifyDownload(row) {
  if (!officialViews.includes(row)) throw Error("Unknown release");
  const response = await fetch(viewDistribution + row.url, {
    redirect: "error",
    credentials: "omit",
    signal: AbortSignal.timeout(240000),
  });
  if (response.status !== 200 || !response.body) throw Error("Download failed");
  const hash = createHash("sha256");
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > viewSize[row.id]) throw Error("Oversized package");
    hash.update(chunk);
  }
  if (size !== viewSize[row.id] || hash.digest("hex") !== row.sha256)
    throw Error("Package mismatch: " + row.id);
}
if (import.meta.main) {
  for (const row of officialViews) await verifyDownload(row);
  const path = "registry/views.json";
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (
    !lstatSync("registry").isDirectory() ||
    (info && (!info.isFile() || info.nlink !== 1))
  )
    throw Error("Invalid registry output");
  writeFileSync(path, JSON.stringify(officialViews, null, 2) + "\n");
}
