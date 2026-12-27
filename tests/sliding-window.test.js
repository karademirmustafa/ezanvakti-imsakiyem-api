const request = require("supertest");
const express = require("express");
const { SlidingWindowStore } = require("../dist/utils/sliding-window.store");

jest.mock("../dist/utils/redis.util", () => ({
  getFromCache: jest.fn(),
  setToCache: jest.fn(),
}));

const { getFromCache, setToCache } = require("../dist/utils/redis.util");
const { globalCacheMiddleware } = require("../dist/middlewares/cache.middleware");
const { getLogData } = require("../dist/utils/logger.util");

process.env.RATE_LIMIT_MAX = "6";
process.env.RATE_LIMIT_MISS_MAX = "2";
process.env.RATE_LIMIT_WINDOW_MS = "300000";
const { rateLimiter, missRateLimiter } = require("../dist/middlewares/rate-limit.middleware");

const app = express();
const service = jest.fn();
const cache = new Map();
const events = [];
app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.on("finish", () => events.push(getLogData(req, res, res.statusCode)));
  next();
});
app.use(rateLimiter, globalCacheMiddleware());
app.use("/api", missRateLimiter);
app.get("/api/v2/times", async (req, res) => {
  service();
  await new Promise(resolve => setTimeout(resolve, 20));
  if (req.query.bad) return res.status(400).json({ success: false });
  res.json({ success: true, data: { times: [{ date: "2027-01-01" }] } });
});
const get = (ip, id, q = "") => request(app).get("/api/v2/times?district=" + id + q)
  .set("X-Forwarded-For", "192.0.2." + ip);

beforeEach(() => {
  cache.clear();
  jest.clearAllMocks();
  events.length = 0;
  getFromCache.mockImplementation(async k => cache.get(k));
  setToCache.mockImplementation(async (key, value) => { cache.set(key, value); });
});

test("each accepted request expires individually, and denied attempts do not extend the wait", () => {
  jest.useFakeTimers().setSystemTime(0);
  const s = new SlidingWindowStore(300000, 2);
  try {
    expect(s.increment("a").totalHits).toBe(1);
    jest.advanceTimersByTime(299900);
    expect(s.increment("a").totalHits).toBe(2);
    expect(s.increment("a")).toEqual({ totalHits: 3, resetTime: new Date(300000) });
    expect(s.increment("b").totalHits).toBe(1);
    jest.advanceTimersByTime(100);
    expect(s.increment("a")).toEqual({ totalHits: 2, resetTime: new Date(599900) });
    expect(s.increment("a").totalHits).toBe(3);
    jest.advanceTimersByTime(300000);
    expect(s.get("a")).toBeUndefined();
  } finally {
    s.shutdown();
    jest.useRealTimers();
  }
});

test("a miss limit does not block hits; the general limit rejects before Redis", async () => {
  await get(1, 1).expect(200).expect("X-RateLimit-Miss-Remaining", "1").expect("RateLimit-Limit", "6");
  await get(1, 2).expect(200).expect("X-RateLimit-Miss-Remaining", "0");
  const denied = await get(1, 3).expect(429).expect("RateLimit-Limit", "2")
    .expect("Cache-Control", "no-store").expect("X-RateLimit-Scope", "miss");
  expect(+denied.headers["retry-after"]).toBeGreaterThan(0);
  expect(events.at(-1)).toMatchObject({ rateLimitScope: "miss", url: "/api/v2/times" });
  for (let i = 0; i < 3; i++) {
    const hit = await get(1, 1).expect(200).expect("X-Cache", "HIT");
    expect(hit.headers["x-ratelimit-miss-remaining"]).toBeUndefined();
  }
  await get(1, 1).expect(429).expect("X-RateLimit-Scope", "general").expect("Retry-After", /\d+/);
  expect(events.at(-1).rateLimitScope).toBe("general");
  expect(getFromCache).toHaveBeenCalledTimes(6);
  expect(service).toHaveBeenCalledTimes(2);
  expect(setToCache).toHaveBeenCalledTimes(2);
  await get(2, 3).expect(200);
});

test("only one parallel request spends the miss quota on success", async () => {
  const results = await Promise.all(Array.from({ length: 4 }, () => get(3, 10).expect(200)));
  expect(results.filter(r => r.headers["x-cache"] === "COALESCED")).toHaveLength(3);
  await get(3, 11).expect(200).expect("X-RateLimit-Miss-Remaining", "0");
  await get(3, 12).expect(429).expect("X-RateLimit-Scope", "miss");
  expect(service).toHaveBeenCalledTimes(2);
});

test("failed coalescing, invalid data and Redis outages cannot bypass the miss limit", async () => {
  getFromCache.mockRejectedValue(new Error("offline"));
  const results = await Promise.all(Array.from({ length: 4 }, () => get(4, 12, "&bad=true")));
  expect(results.map(r => r.status).sort()).toEqual([400, 400, 429, 429]);
  expect(service).toHaveBeenCalledTimes(2);
  expect(setToCache).not.toHaveBeenCalled();
});

test("HEAD cannot bypass the miss quota", async () => {
  await get(5, 1).expect(200);
  await get(5, 2).expect(200);
  await request(app).head("/api/v2/times").set("X-Forwarded-For", "192.0.2.5")
    .expect(429).expect("X-RateLimit-Scope", "miss");
});
