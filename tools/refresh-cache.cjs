const { randomUUID } = require("node:crypto");
const { mkdirSync, writeFileSync, renameSync } = require("node:fs");

const revision = randomUUID();
const file = "cache-state/" + revision;
mkdirSync("cache-state", { recursive: true });
writeFileSync(file, revision, { flag: "wx" });
renameSync(file, "cache-state/revision");
console.log("Cache revision updated. Allow two seconds for active instances.");
