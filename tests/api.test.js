require("reflect-metadata");
const request = require("supertest");
const { InversifyExpressServer } = require("inversify-express-utils");

jest.mock("../dist/utils/redis.util", () => ({
  getFromCache: jest.fn(), setToCache: jest.fn(),
}));
jest.mock("../dist/utils/logger.util", () => ({
  logger: { error: jest.fn() }, getLogData: jest.fn(),
}));
const { getFromCache, setToCache } = require("../dist/utils/redis.util");
const { requestIdMiddleware } = require("../dist/middlewares/request-id.middleware");
const { extendResponse } = require("../dist/middlewares/response-extender.middleware");
const { globalCacheMiddleware } = require("../dist/middlewares/cache.middleware");
const { errorHandler } = require("../dist/middlewares/error.middleware");
const { container } = require("../dist/config/inversify.config");
const { V2Service } = require("../dist/services/v2.service");
const { PrayerService } = require("../dist/services/prayer-time.service");
const { resolveRange } = require("../dist/utils/v2-dates.util");
const { calculateDateRange, adjustDateToTimezone } = require("../dist/utils/date.util");

const district = { _id: "9509", name: "YUKSEKOVA", timezone: "Europe/Istanbul",
  names: { tr: "Yuksekova", en: "English", ar: "Arabic" } };
const day = date => ({ date: new Date(date + "T00:00:00Z"),
  times: { imsak: "05:44", gunes: "07:11", ogle: "12:11", ikindi: "14:41", aksam: "17:02", yatsi: "18:23" } });
const svc = { district: jest.fn(), withParents: jest.fn(), nearest: jest.fn(),
  timesBetween: jest.fn(), districtWithParents: jest.fn() };
const v1 = { getPrayerTimesBetweenDates: jest.fn(), getRawPrayerTimesBetweenDates: jest.fn() };
container.rebind(V2Service).toConstantValue(svc);
container.rebind(PrayerService).toConstantValue(v1);
const app = new InversifyExpressServer(container)
  .setConfig(app => app.use(requestIdMiddleware, extendResponse(), globalCacheMiddleware()))
  .setErrorConfig(app => app.use(errorHandler)).build();
const get = path => request(app).get("/api/" + path);
const times = "v2/times?district=9509&date=2027-01-01";
const cache = new Map();
process.env.SHORT_CACHE_TIME = "3600";
process.env.LONG_CACHE_TIME = "86400";

beforeEach(() => {
  jest.resetAllMocks();
  cache.clear();
  getFromCache.mockImplementation(async k => cache.get(k));
  setToCache.mockImplementation(async (k, v) => { cache.set(k, v); });
  svc.district.mockResolvedValue(district);
  svc.districtWithParents.mockResolvedValue(district);
  svc.withParents.mockResolvedValue({});
  svc.timesBetween.mockResolvedValue([day("2027-01-01")]);
});
afterEach(() => jest.useRealTimers());

function setNow(instant) {
  jest.useFakeTimers({ now: new Date(instant), doNotFake: ["nextTick", "setImmediate", "setTimeout"] });
}

test("parallel cold requests share one read and get distinct request IDs", async () => {
  svc.timesBetween.mockImplementation(async () => {
    await new Promise(resolve => setTimeout(resolve, 40));
    return [day("2027-01-01")];
  });
  const responses = await Promise.all(Array.from({ length: 16 }, () => get(times).expect(200)));
  expect(svc.timesBetween).toHaveBeenCalledTimes(1);
  expect(setToCache).toHaveBeenCalledTimes(1);
  expect(new Set(responses.map(r => r.headers["x-request-id"])).size).toBe(16);
  for (const r of responses) expect(r.body).toEqual(responses[0].body);
  expect(responses.some(r => r.headers["x-cache"] === "COALESCED")).toBe(true);
  await get(times).set("If-None-Match", responses[0].headers.etag).expect("X-Cache", "HIT").expect(304);
});

test("cache varies by language, query wins over Accept-Language", async () => {
  for (const lang of ["tr", "en", "ar", "tr"]) {
    const r = await get(times).set("Accept-Language", lang).expect(200).expect("Vary", /Accept-Language/);
    expect(r.body.data.location.name).toBe(district.names[lang]);
  }
  expect(svc.timesBetween).toHaveBeenCalledTimes(3);
  const r = await get(times + "&lang=en").set("Accept-Language", "ar").expect(200);
  expect(r.body.data.location.name).toBe("English");
});

test("v1 empty result is not cached, populated result gets a fresh request ID", async () => {
  const path = "prayer-times/9509/daily";
  v1.getPrayerTimesBetweenDates.mockResolvedValueOnce([]).mockResolvedValue([day("2027-01-01")]);
  await get(path).expect(200);
  expect(cache.size).toBe(0);
  await get(path).set("X-Request-ID", "first").expect(200);
  const hit = await get(path).set("X-Request-ID", "second").expect("X-Cache", "HIT");
  expect(hit.body.requestId).toBe("second");
  expect(hit.body.data).toHaveLength(1);
  expect(v1.getPrayerTimesBetweenDates).toHaveBeenCalledTimes(2);
});

test("missing times and corrupt cache entries can recover", async () => {
  svc.timesBetween.mockResolvedValueOnce([]);
  const result = await get(times).expect(404).expect("Cache-Control", "no-store");
  expect(result.body.error.code).toBe("NO_TIMES_FOR_RANGE");
  expect(cache.size).toBe(0);
  getFromCache.mockResolvedValueOnce("{");
  await get(times).expect("X-Cache", "MISS").expect(200);
  await get(times).expect("X-Cache", "HIT").expect(200);
});

test("coordinates skip candidates without data, use bounded TTL and no raw coordinates in keys", async () => {
  svc.nearest.mockResolvedValue([{ _id: "missing" }, { ...district, dist_m: 1234 }]);
  svc.timesBetween.mockResolvedValueOnce([]);
  const r = await get("v2/times?lat=37.54&lon=44.25&date=2027-01-01").expect(200);
  expect(svc.nearest).toHaveBeenCalledWith(37.54, 44.25, 50, 5);
  expect(r.body.data.location).toMatchObject({ district_id: "9509", match: { distance_km: 1.23 } });
  expect([...cache.keys()][0]).not.toContain("37.54");
  expect(setToCache.mock.calls[0][2]).toBeLessThanOrEqual(300);
});

test("nearest stores only a short-lived result under an opaque key, with no browser caching", async () => {
  const path = "v2/locations/nearest?lat=37.54321&lon=44.45678";
  svc.nearest.mockResolvedValue([{ ...district, dist_m: 200 }]);
  svc.parentMaps = jest.fn().mockResolvedValue(() => ({}));
  await get(path).expect(200).expect("Cache-Control", "no-store").expect("X-Cache", "MISS");
  await get(path).expect(200).expect("Cache-Control", "no-store").expect("X-Cache", "HIT");
  const [key, data, ttl] = setToCache.mock.calls[0];
  expect(key).toMatch(/^api:2:geo:[a-f0-9]{64}$/);
  expect(data).not.toMatch(/37\.54321|44\.45678/);
  expect(ttl).toBe(300);
});

test.each(["", "district=9509&lat=2&lon=1", "lat=91&lon=1", "district=9509&date=2027-02-29",
  "district=9509&from=2027-01-01", "district=9509&from=2027-01-01&to=2028-01-02",
  "district=9509&lang=bad"])("rejects invalid input without caching: %s", async query => {
  await get("v2/times?" + query).expect(400).expect("Cache-Control", "no-store");
  expect(setToCache).not.toHaveBeenCalled();
});

test("Turkey local midnight expires implicit today at New Year", async () => {
  setNow("2026-12-31T20:59:55Z");
  svc.timesBetween.mockResolvedValueOnce([day("2026-12-31")]);
  const path = "v2/times?district=9509";
  await get(path).expect(200).expect("Cache-Control", "public, max-age=5");
  jest.setSystemTime(new Date("2026-12-31T21:00:00Z"));
  const r = await get(path).expect("X-Cache", "MISS").expect(200);
  expect(r.body.meta.from).toBe("2027-01-01");
  expect(svc.timesBetween).toHaveBeenLastCalledWith("9509", "2027-01-01", "2027-01-01");
});

test.each([
  ["v2/times?district=9509", 43200],
  ["v2/times?district=9509&period=weekly", 43200],
  ["v2/times?district=9509&period=monthly", 86400],
  ["v2/times?district=9509&period=yearly", 604800],
  ["v2/times?district=9509&period=yearly&from=2027-01-01&to=2027-01-01", 3600],
  ["prayer-times/9509", 86400],
  ["prayer-times/9509/yearly?startDate=2027-01-01&endDate=2027-01-02", 3600],
  ["v2/districts/9509/prayer-times/year", 604800],
])("sets period-specific Redis TTL independently of HTTP freshness: %s", async (path, ttl) => {
  setNow("2027-01-01T09:00:00Z");
  v1.getPrayerTimesBetweenDates.mockResolvedValue([day("2027-01-01")]);
  v1.getRawPrayerTimesBetweenDates.mockResolvedValue([day("2027-01-01")]);
  const r = await get(path).expect(200);
  expect(setToCache.mock.calls[0][2]).toBe(ttl);
  if (path.startsWith("v2/times")) expect(r.headers["cache-control"]).toBe("public, max-age=3600");
});

test("implicit current month and year expire locally, fixed years remain valid", async () => {
  setNow("2026-12-31T14:59:55Z");
  svc.district.mockResolvedValue({ ...district, timezone: "Asia/Tokyo" });
  for (const period of ["yearly", "monthly"]) {
    await get("v2/times?district=9509&period=" + period).expect(200).expect("Cache-Control", "public, max-age=5");
  }
  await get(times + "&period=yearly").expect(200);
  expect(setToCache.mock.calls.map(c => c[2])).toEqual([5, 5, 604800]);
  jest.setSystemTime(new Date("2026-12-31T15:00:00Z"));
  await get("v2/times?district=9509&period=yearly").expect("X-Cache", "MISS");
  expect(svc.timesBetween).toHaveBeenLastCalledWith("9509", "2027-01-01", "2027-12-31");
  await get(times + "&period=yearly").expect("X-Cache", "HIT");
});

test("annual coordinates remain short lived and private", async () => {
  setNow("2027-02-03T07:00:00Z");
  svc.nearest.mockResolvedValue([{ ...district, dist_m: 1234 }]);
  await get("v2/times?lat=37.54&lon=44.25&period=yearly").expect(200).expect("Cache-Control", "no-store");
  expect(setToCache.mock.calls[0][2]).toBe(300);
});

test("compressed v1 annual responses preserve rows, regenerate IDs and recover after corruption", async () => {
  const path = "prayer-times/9509/yearly?startDate=2027-01-01";
  const rows = Array.from({ length: 365 }, (_, i) => day(new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10)));
  v1.getPrayerTimesBetweenDates.mockResolvedValue(rows);
  const first = await get(path).set("X-Request-ID", "first").expect(200);
  const second = await get(path).set("X-Request-ID", "second").expect(200);
  expect(second.body.data).toEqual(first.body.data);
  expect(second.body.requestId).toBe("second");
  const hit = await get(path).expect("X-Cache", "HIT");
  expect(hit.body.data).toEqual(first.body.data);
  const [key, raw, ttl] = setToCache.mock.calls[0];
  expect(ttl).toBe(604800);
  expect(JSON.parse(raw).gzip).toBeTruthy();
  expect(raw.length).toBeLessThan(first.text.length / 2);
  cache.set(key, JSON.stringify({ expires: Date.now() + 10000, gzip: "corrupt" }));
  await get(path).expect(200).expect("X-Cache", "MISS");
  expect(v1.getPrayerTimesBetweenDates).toHaveBeenCalledTimes(2);
});

test("next cache does not outlive the next prayer", async () => {
  setNow("2027-01-01T02:43:57Z");
  const path = "v2/times/next?district=9509";
  const r = await get(path).expect(200).expect("Cache-Control", "public, max-age=3");
  expect(r.body.data.next.name).toBe("imsak");
  jest.setSystemTime(new Date("2027-01-01T02:44:00Z"));
  const after = await get(path).expect(200).expect("Cache-Control", "public, max-age=15");
  expect(after.body.data.current.name).toBe("imsak");
  expect(after.body.data.next.name).toBe("gunes");
});

test("next rolls forward to tomorrow after the last prayer", async () => {
  setNow("2026-12-31T20:05:00Z");
  svc.timesBetween.mockResolvedValue([day("2026-12-31"), day("2027-01-01")]);
  const r = await get("v2/times/next?district=9509").expect(200);
  expect(r.body.data.current.name).toBe("yatsi");
  expect(r.body.data.next.at).toBe("2027-01-01T05:44:00+03:00");
});

test("preview week respects the district timezone and includes exactly seven dates", async () => {
  setNow("2026-12-31T22:30:00Z");
  svc.districtWithParents.mockResolvedValue({ ...district, timezone: "America/New_York" });
  v1.getRawPrayerTimesBetweenDates.mockResolvedValue([day("2026-12-31")]);
  const r = await get("v2/districts/9509/prayer-times/week").expect(200);
  expect(r.body.data.range).toEqual({ from: "2026-12-31T00:00:00.000Z", to: "2027-01-06T00:00:00.000Z" });
});

test("month/year boundaries include leap day and no day of the next year", () => {
  const tz = district.timezone;
  expect(resolveRange({ date: "2028-02-29", period: "monthly" }, tz).to).toBe("2028-02-29");
  expect(resolveRange({ date: "2027-12-31", period: "yearly" }, tz))
    .toEqual({ from: "2027-01-01", to: "2027-12-31" });
  const { startDate, endDate } = calculateDateRange("yearly", "2027-12-31");
  expect(adjustDateToTimezone(startDate).toISOString()).toBe("2026-12-31T21:00:00.000Z");
  expect(adjustDateToTimezone(endDate, tz, true).toISOString()).toBe("2027-12-31T20:59:59.999Z");
});

test.each(["from=2027-02-29&to=2027-03-05", "from=2026-01-01&to=2027-12-31",
  "from=2027-01-01&to=2027-01-02&page=2"])("preview rejects invalid range: %s", async query => {
  await get("v2/districts/9509/prayer-times?" + query).expect(400);
  expect(svc.districtWithParents).not.toHaveBeenCalled();
});

test("next skips nearby locations without today's data and uses the Turkish civil date", async () => {
  setNow("2026-12-31T20:30:00Z");
  svc.nearest.mockResolvedValue([{ ...district, _id: "missing", dist_m: 20 },
    { ...district, country_id: "2", timezone: "Asia/Tbilisi", dist_m: 500 }]);
  svc.timesBetween.mockResolvedValueOnce([day("2027-01-01")])
    .mockResolvedValueOnce([day("2026-12-31"), day("2027-01-01")]);
  const r = await get("v2/times/next?lat=37.54&lon=44.25").expect(200);
  expect(r.body.data.location).toMatchObject({ district_id: "9509", timezone: "Europe/Istanbul" });
  expect(r.body.data.now).toBe("2026-12-31T23:30:00+03:00");
  expect(r.body.data.next.at).toBe("2027-01-01T05:44:00+03:00");
});

test("a shared timetable retains its own district and points to Ankara Merkez", async () => {
  svc.district.mockResolvedValue({ _id: "100008", country_id: "2", name: "GOLBASI", copied_from: "9206" });
  svc.withParents.mockResolvedValue({ state: { name: "Ankara" }, country: { name: "Turkiye" } });
  const r = await get("v2/times?district=100008&date=2027-01-01").expect(200);
  expect(r.body.data.location).toMatchObject({ district_id: "100008", label: "GOLBASI, Ankara, Turkiye" });
  expect(r.body.data.source).toMatchObject({ type: "copied_from_center", center_district_id: "9206" });
  expect(svc.timesBetween).toHaveBeenCalledWith("100008", "2027-01-01", "2027-01-01");
});
