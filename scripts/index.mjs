import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { TextDecoder } from "node:util";
import { decodeIndex, registry } from "./catalog.ts";
import { verifyPackage } from "./package.mjs";

const decoder = new TextDecoder("utf8", { fatal: true, ignoreBOM: true });
function read(path, max = 262144) {
  const info = lstatSync(path);
  if (!info.isFile() || info.size > max) throw Error("Invalid input: " + path);
  return readFileSync(path);
}
function directory(path) {
  if (!lstatSync(path).isDirectory()) throw Error("Invalid directory: " + path);
  return path;
}
function example(row) {
  return row.id === "example.line-count" && row.url === "line-count.js";
}
export function readEntries(root, previous = []) {
  const plugins = directory(join(root, "plugins"));
  const list = readdirSync(plugins)
    .sort()
    .map((id) => {
      const path = directory(join(plugins, id));
      const file = decoder.decode(read(join(path, "manifest.json"), 16384));
      const row = JSON.parse(file);
      if (row.id !== id || JSON.stringify(row, null, 2) + "\n" !== file)
        throw Error("Check ID, duplicate keys and JSON formatting in " + id);
      const files = readdirSync(path);
      if (
        files.length !== (example(row) ? 1 : 2) ||
        (!example(row) && !files.includes(row.url))
      )
        throw Error("Unexpected submission files: " + id);
      return row;
    });
  return registry(list, previous);
}

export function generate(root) {
  const output = join(root, "registry");
  if (!existsSync(output)) mkdirSync(output);
  directory(output);
  const index = join(output, "index.json");
  const previous = existsSync(index)
    ? decodeIndex(decoder.decode(read(index)))
    : [];
  const rows = readEntries(root, previous);
  const text = JSON.stringify(rows, null, 2) + "\n";
  if (Buffer.byteLength(text) > 262144) throw Error("Index too large");
  const pending = [];
  for (const row of rows) {
    const dir = example(row)
      ? directory(join(root, "examples"))
      : join(root, "plugins", row.id);
    const data = read(join(dir, row.url));
    verifyPackage(row, data);
    const path = join(output, row.url);
    if (!existsSync(path)) pending.push([path, data]);
    else if (!read(path).equals(data))
      throw Error("Use a new filename: " + row.url);
  }
  for (const [path, data] of pending) writeFileSync(path, data, { flag: "wx" });
  if (existsSync(index)) {
    if (read(index).toString() === text) return;
    if (lstatSync(index).nlink !== 1) throw Error("Invalid index link");
    writeFileSync(index, text);
  } else writeFileSync(index, text, { flag: "wx" });
}
