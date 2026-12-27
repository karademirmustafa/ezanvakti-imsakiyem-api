import { readFile } from "node:fs/promises";

let revision = "";
let nextCheck = 0;
let checking: Promise<string> | undefined;

export function cacheRevision(): string | Promise<string> {
  if (Date.now() < nextCheck) return revision;
  if (!checking) {
    checking = readFile("cache-state/revision", "utf8")
      .then(value => {
        revision = value.trim() + ":";
        return revision;
      })
      .catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") console.error("Cache revision unavailable");
        return revision;
      })
      .finally(() => {
        nextCheck = Date.now() + 2000;
        checking = undefined;
      });
  }
  return checking;
}
