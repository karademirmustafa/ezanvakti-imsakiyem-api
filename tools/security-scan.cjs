const { spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const semver = require("semver");

const out = "reports/security";
const image = "imsakiyem-api:security-dev";
const file = name => path.join(out, name);
const save = (name, data) => fs.writeFileSync(file(name), JSON.stringify(data, null, 2) + "\n");
const read = name => JSON.parse(fs.readFileSync(file(name), "utf8"));

function run(cmd, args, allowed = [0]) {
  const result = spawnSync(cmd, args, {
    encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (!allowed.includes(result.status)) throw new Error(`${cmd} exited with ${result.status}`);
  return result.stdout.trim();
}

function audit(name, scope) {
  const report = JSON.parse(run("npm", ["audit", "--json", ...scope], [0, 1]));
  save(name, report);
  if (report.error || !report.metadata?.dependencies?.prod) throw new Error("Incomplete npm audit");
  return report.metadata.vulnerabilities.total;
}

function trivy(name, target, types) {
  run("trivy", [target[0], "--scanners", "vuln", "--format", "json", "--output", file(name),
    "--no-progress", "--skip-version-check", ...target.slice(1)]);
  const results = read(name).Results;
  for (const type of types) {
    if (!results.some(r => r.Type === type)) throw new Error(`Trivy: no ${type} inventory`);
  }
  return results.flatMap(r => r.Vulnerabilities || []);
}

async function getJSON(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error(`${new URL(url).hostname}: HTTP ${response.status}`);
  return response.json();
}

async function nvd(ids) {
  const records = [];
  for (let i = 0; i < ids.length; i += 50) {
    if (i) await new Promise(resolve => setTimeout(resolve, 6500));
    const response = await getJSON("https://services.nvd.nist.gov/rest/json/cves/2.0?cveIds=" +
      ids.slice(i, i + 50).join(","));
    for (const { cve } of response.vulnerabilities) {
      records.push({ id: cve.id, status: cve.vulnStatus, scores: Object.values(cve.metrics)
        .flat().filter(m => m.cvssData).map(m => ({
          source: m.source, version: m.cvssData.version, score: m.cvssData.baseScore,
        })) });
    }
  }
  save("nvd.json", { records, missing: ids.filter(id => !records.some(r => r.id === id)) });
  if (!records.length) throw new Error("Empty NVD response");
  return records;
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const version = fs.readFileSync(".nvmrc", "utf8").trim();
  if (version !== process.versions.node) throw new Error(`Use Node ${version} (nvm use)`);
  const production = audit("npm-production.json", ["--omit=dev"]);
  const all = audit("npm-all.json", ["--include=dev"]);
  const packages = trivy("trivy-lock.json", ["fs", "--include-dev-deps", "--skip-dirs", "reports",
    "--skip-dirs", "node_modules", "--skip-dirs", "open-data", "."], ["npm"]);
  run("osv-scanner", ["scan", "source", "-L", "package-lock.json", "--format", "json",
    "--output-file", file("osv.json")], [0, 1]);
  const osv = read("osv.json").results.flatMap(r => r.packages).flatMap(p => p.vulnerabilities);

  run("docker", ["build", "--pull", "-t", image, "."]);
  const runtime = JSON.parse(run("docker", ["run", "--rm", "--network", "none", image, "node", "-p",
    'JSON.stringify({node:process.versions.node,arch:process.arch,mongoose:require("mongoose").version,mongodb:require("mongodb/package.json").version})']));
  if (runtime.node !== version) throw new Error("Docker and .nvmrc versions differ");
  const container = trivy("trivy-image.json", ["image", "--image-src", "docker", image], ["alpine", "node-pkg"]);
  const core = Object.values(await getJSON("https://raw.githubusercontent.com/nodejs/security-wg/main/vuln/core/index.json"));
  const schedule = await getJSON("https://raw.githubusercontent.com/nodejs/Release/main/schedule.json");
  const end = schedule["v" + semver.major(version)].end;
  if (!core.length || !Date.parse(end) || core.some(v => !semver.validRange(v.vulnerable))) {
    throw new Error("Incomplete Node.js advisory data");
  }
  const affected = core.filter(v => semver.satisfies(version, v.vulnerable) && !semver.satisfies(version, v.patched));
  save("node.json", { runtime, end, advisories: core.length, affected });

  const ids = [...new Set(["CVE-2026-126837", "CVE-2026-119179", "CVE-2026-126835",
    ...packages.concat(container).map(v => v.VulnerabilityID),
    ...osv.flatMap(v => v.aliases || []), ...affected.flatMap(v => v.cve || []),
  ].filter(id => /^CVE-\d{4}-\d{4,}$/.test(id)))];
  const refs = await nvd(ids);
  const findings = { production, all, trivyLock: packages.length, trivyImage: container.length,
    osv: osv.length, node: affected.length };
  const summary = {
    scannedAt: new Date().toISOString(), runtime, nodeEndOfLife: end, findings,
    lockSha256: createHash("sha256").update(fs.readFileSync("package-lock.json")).digest("hex"),
    imageId: read("trivy-image.json").Metadata.ImageID,
    trivy: JSON.parse(run("trivy", ["version", "--format", "json"])),
    osv: run("osv-scanner", ["--version"]).split("\n")[0], npm: run("npm", ["--version"]),
    nvd: { requested: ids.length, received: refs.length },
  };
  save("summary.json", summary);
  console.log(summary);
  if (Object.values(findings).some(count => count !== 0) || Date.now() >= Date.parse(end) ||
      refs.length !== ids.length) process.exitCode = 1;
}

main().catch(err => { console.error(err.message); process.exitCode = 1; });
