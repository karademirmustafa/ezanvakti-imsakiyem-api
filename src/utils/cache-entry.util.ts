import { promisify } from "node:util";
import { gzip, gunzip } from "node:zlib";

export type Cached = { body: string; expires: number };
const compress = promisify(gzip);
const decompress = promisify(gunzip);
const maxBytes = 4 * 1024 * 1024;

export async function encodeEntry(entry: Cached, annual: boolean): Promise<string> {
  if (annual && entry.body.length >= 4096 && Buffer.byteLength(entry.body) <= maxBytes) {
    const bytes = await compress(entry.body, { level: 2 });
    const compressed = bytes.toString("base64");
    if (compressed.length < entry.body.length) {
      return JSON.stringify({ expires: entry.expires, gzip: compressed });
    }
  }
  return JSON.stringify(entry);
}

export async function decodeEntry(raw: string): Promise<Cached | null> {
  const entry = JSON.parse(raw);
  if (!Number.isFinite(entry?.expires) || entry.expires <= Date.now()) return null;
  if (typeof entry.body === "string") return entry;
  if (typeof entry.gzip !== "string" || entry.gzip.length > maxBytes) return null;
  const bytes = await decompress(Buffer.from(entry.gzip, "base64"), { maxOutputLength: maxBytes });
  return { body: bytes.toString("utf8"), expires: entry.expires };
}
