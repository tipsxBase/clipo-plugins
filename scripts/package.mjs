import { createHash } from "node:crypto";
import { TextDecoder } from "node:util";
import { validate } from "./text.ts";

export function verifyPackage(entry, bytes) {
  if (bytes.length > 256 * 1024) throw Error("Package too large");
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== entry.sha256) throw Error("SHA-256 mismatch");
  const text = new TextDecoder("utf8", { fatal: true, ignoreBOM: true }).decode(
    bytes,
  );
  const end = text.indexOf("\n");
  if (end < 0 || !text.startsWith("// ") || !text.slice(end + 1).trim())
    throw Error("Missing manifest or body");
  const header = text.slice(3, end);
  const manifest = JSON.parse(header);
  validate(manifest);
  if (header !== JSON.stringify(manifest))
    throw Error("Non-canonical manifest");
  for (const key of Object.keys(manifest)) {
    if (JSON.stringify(entry[key]) !== JSON.stringify(manifest[key]))
      throw Error("Header mismatch: " + key);
  }
}
