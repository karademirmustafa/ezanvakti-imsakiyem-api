// Only run against the isolated loopback test instance with 2027 data and its own Redis.
const { performance } = require("node:perf_hooks");
const { randomUUID } = require("node:crypto");
const { mkdirSync, writeFileSync } = require("node:fs");
const port = Number(process.env.BENCH_PORT || 47831);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error("Invalid local port");
const base = "http://127.0.0.1:" + port + "/api/";
const runId = randomUUID();
const day = i => new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10);
const daily = i => "v2/times?district=9509&date=" + day(i);
const coordinates = i => "v2/times?lat=" + (37.546 + i / 1e6).toFixed(6) + "&lon=44.25827&date=2027-01-01";
const range = i => "prayer-times/9509/range?startDate=" + day(i) + "&endDate=" + day(i);
const yearly = "v2/times?district=9509&period=yearly&date=2027-01-01";
const mixed = [daily(10), range(20), coordinates(20), "v2/locations/search?q=yuksekova",
  "v2/locations/nearest?lat=37.54627&lon=44.25827", "v2/locations/districts/9509",
  "v2/times?district=9509&period=monthly&date=2027-02-01"];
const results = [];

async function read(url) {
  const r = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw Error("HTTP " + r.status);
  const b = await r.json();
  if (!b.success || !b.data || (Array.isArray(b.data) && !b.data.length)) throw Error("Empty response");
  if (b.data.times) {
    const expected = url.includes("yearly") ? 365 : url.includes("monthly") ? 28 : 1;
    const first = expected === 365 ? day(0) : new URL(url).searchParams.get("date");
    if (b.data.location.district_id !== "9509" || b.data.times.length !== expected ||
        b.data.times[0].date !== first || (expected === 365 && b.data.times.at(-1).date !== day(364))) {
      throw Error("Bad v2 data");
    }
  } else if (url.includes("/range?") && (b.data.length !== 1 ||
             b.data[0].date.slice(0, 10) !== new URL(url).searchParams.get("startDate"))) {
    throw Error("Bad v1 data");
  }
  return r.headers.get("x-cache");
}

async function measure(name, count, concurrency, path, warm = false) {
  // Use a fresh namespace per scenario without deleting any Redis keys.
  const urls = Array.from({ length: count }, (_, i) => {
    const route = path(i);
    return base + route + (route.includes("?") ? "&" : "?") + "bench=" + runId + name;
  });
  if (warm) for (const url of new Set(urls)) await read(url);
  const cache = {}, latencies = [], errors = {};
  let index = 0;
  async function worker() {
    while (index < urls.length) {
      const url = urls[index++];
      const start = performance.now();
      try {
        const key = await read(url);
        cache[key] = (cache[key] || 0) + 1;
        latencies.push(performance.now() - start);
      } catch (e) {
        errors[e.message] = (errors[e.message] || 0) + 1;
      }
    }
  }
  const started = performance.now();
  await Promise.all(Array.from({ length: concurrency }, worker));
  const seconds = (performance.now() - started) / 1000;
  latencies.sort((a, b) => a - b);
  const pct = p => Number(latencies[Math.ceil(latencies.length * p) - 1]?.toFixed(2));
  const result = { name, count, concurrency, cache, errors, rps: Math.round(latencies.length / seconds),
    p50ms: pct(0.5), p95ms: pct(0.95), p99ms: pct(0.99) };
  if (latencies.length !== count || (warm && cache.MISS) || (!warm && cache.MISS !== count)) process.exitCode = 1;
  results.push(result);
  console.log(JSON.stringify(result));
}

async function run() {
  await read(base + daily(0));
  await measure("v1-daily-cold", 300, 12, range);
  await measure("v1-daily-warm", 1200, 12, () => range(1), true);
  await measure("v2-daily-cold", 300, 12, daily);
  await measure("v2-daily-warm", 1200, 12, () => daily(1), true);
  await measure("geo-cold", 300, 12, coordinates);
  await measure("geo-warm", 1200, 12, () => coordinates(10), true);
  await measure("yearly-cold", 60, 6, i => yearly.replace(day(0), day(i)));
  await measure("yearly-warm", 300, 6, () => yearly, true);
  await measure("mixed-warm", 3600, 24, i => mixed[i % mixed.length], true);
  mkdirSync("reports", { recursive: true });
  writeFileSync("reports/benchmark.json", JSON.stringify({ at: new Date(), node: process.version, results }, null, 2) + "\n");
}

run().catch(e => { console.error(e.message); process.exitCode = 1; });
