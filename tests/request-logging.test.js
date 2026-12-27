const express = require("express");
const request = require("supertest");
const { EventEmitter } = require("node:events");

jest.mock("winston-daily-rotate-file", () => ({}));
jest.mock("winston", () => ({
  ...jest.requireActual("winston"),
  transports: { DailyRotateFile: jest.fn(), Console: jest.fn() },
  createLogger: () => ({ add: jest.fn(), info: jest.fn(), error: jest.fn() }),
}));

const { logger } = require("../dist/utils/logger.util");
const { requestLoggingMiddleware } = require("../dist/middlewares/logger.middleware");
const { requestIdMiddleware } = require("../dist/middlewares/request-id.middleware");
const { extendResponse } = require("../dist/middlewares/response-extender.middleware");
const { errorHandler } = require("../dist/middlewares/error.middleware");
const { notFoundMiddleware } = require("../dist/middlewares/not-found.middleware");
const { V2Error } = require("../dist/errors/v2.error");
const Log = require("../dist/models/log.model").default;

const app = express();
app.use(requestLoggingMiddleware, express.json(), requestIdMiddleware, extendResponse());
app.get("/ok/:cache", (req, res) => res.set("X-Cache", req.params.cache).success());
app.get("/compact", (req, res, next) => {
  res.locals.compactV2 = true;
  next(new V2Error(400, "INVALID_DATE", "private-value"));
});
app.get("/failure", () => { throw new Error("private-value"); });
app.use(notFoundMiddleware, errorHandler);

beforeEach(() => jest.clearAllMocks());

function failure(status) {
  expect(logger.error).toHaveBeenCalledTimes(1);
  const [message, data] = logger.error.mock.calls[0];
  expect(message).toBe("Request Failed");
  expect(data).toMatchObject({
    responseCode: status,
    responseTime: expect.any(Number),
    requestId: expect.any(String),
  });
  expect(JSON.stringify(data)).not.toContain("private-value");
  return data;
}

test.each(["HIT", "MISS", "COALESCED"])("records %s exactly once", async cacheStatus => {
  const r = await request(app).get("/ok/" + cacheStatus).expect(200);
  expect(logger.error).not.toHaveBeenCalled();
  expect(logger.info).toHaveBeenCalledTimes(1);
  expect(logger.info.mock.calls[0][1]).toMatchObject({
    responseCode: 200, cacheStatus, requestId: r.headers["x-request-id"],
  });
});

test("records 304 without marking it as a failure", async () => {
  await request(app).get("/ok/HIT").set("If-None-Match", "*").expect(304);
  expect(logger.error).not.toHaveBeenCalled();
  expect(logger.info.mock.calls[0][1]).toMatchObject({ responseCode: 304, cacheStatus: "HIT" });
});

test.each([["/compact", 400], ["/missing", 404], ["/failure", 500]])(
  "records final status for %s without raw error, query or referrer", async (path, status) => {
    const r = await request(app).get(path + "?key=private-value")
      .set("Referer", "https://example.com/?key=private-value").expect(status);
    expect(logger.info).not.toHaveBeenCalled();
    const data = failure(status);
    expect(data.url).toBe(status === 404 ? "unmatched" : path);
    expect(data.requestId).toBe(r.headers["x-request-id"]);
    if (status === 400) expect(data.error.name).toBe("INVALID_DATE");
    expect(data.error.stack).toBeUndefined();
  }
);

test("records early JSON parsing errors with a generated ID", async () => {
  await request(app).post("/").type("json").send("{private-value").expect(400);
  failure(400);
});

test("records 429 and retry window even when the limiter ends the response", async () => {
  const limit = process.env.RATE_LIMIT_MAX;
  process.env.RATE_LIMIT_MAX = "1";
  const { rateLimiter } = require("../dist/middlewares/rate-limit.middleware");
  if (limit === undefined) delete process.env.RATE_LIMIT_MAX;
  else process.env.RATE_LIMIT_MAX = limit;
  const limited = express();
  limited.use(requestLoggingMiddleware, requestIdMiddleware, rateLimiter);
  limited.get("/", (req, res) => res.send("ok"));
  await request(limited).get("/").expect(200);
  const r = await request(limited).get("/?key=private-value").expect(429);
  expect(logger.info).toHaveBeenCalledTimes(1);
  expect(failure(429)).toMatchObject({
    cacheStatus: "BYPASS", retryAfter: r.headers["retry-after"],
  });
  expect(Number(r.headers["retry-after"])).toBeGreaterThan(0);
});

test("an interrupted response logs 499 only once", () => {
  const res = Object.assign(new EventEmitter(), { locals: {}, get: () => undefined, statusCode: 200 });
  requestLoggingMiddleware({ originalUrl: "/?key=private-value", headers: {} }, res, jest.fn());
  res.emit("close");
  res.emit("finish");
  expect(failure(499).error.name).toBe("ConnectionClosed");
  expect(logger.info).not.toHaveBeenCalled();
});

test.each([["/ok/MISS", 200], ["/compact", 400], ["/unknown/37.54321", 404], ["/failure", 500]])(
  "only server metadata reaches logs for %s", async (path, status) => {
    const r = await request(app).get(path + "?lat=37.54321&lon=44.23456&token=private-value")
      .set("X-Forwarded-For", "203.0.113.12")
      .set("X-Request-ID", "37.54321")
      .set("X-Correlation-ID", "203.0.113.12")
      .set("Referer", "https://example.com/?lon=44.23456")
      .set("User-Agent", "private-value")
      .expect(status);
    expect(r.headers["x-request-id"]).toBe("37.54321");
    const data = status === 200 ? logger.info.mock.calls[0][1] : failure(status);
    expect(data.logVersion).toBe(2);
    expect(JSON.stringify(data)).not.toMatch(/37\.54321|44\.23456|203\.0\.113\.12|private-value|127\.0\.0\.1/);
    for (const key of ["ipAddress", "userAgent", "referrer", "query", "params", "correlationId"]) {
      expect(data).not.toHaveProperty(key);
      expect(Log.schema.path(key)).toBeUndefined();
    }
    if (status === 200) expect(data.url).toBe("/ok/:cache");
  }
);

test("MongoDB logs expire 14 days after request time", () => {
  expect(Log.schema.indexes()).toContainEqual([
    { timestamp: 1 }, expect.objectContaining({ expireAfterSeconds: 1209600 }),
  ]);
});

test.each([200, 429])("records API templates even before routing (%s)", async status => {
  const early = express();
  early.use(requestLoggingMiddleware, (req, res) => res.sendStatus(status));
  await request(early).get("/api/prayer-times/37.54321/daily?lon=44.23456").expect(status);
  const data = status === 200 ? logger.info.mock.calls[0][1] : failure(status);
  expect(data.url).toBe("/api/prayer-times/{districtId}/{period}");
  expect(data.prayerPeriod).toBe("daily");
  expect(JSON.stringify(data)).not.toMatch(/37\.54321|44\.23456/);
});

test.each([
  ["/prayer-times/12345", "monthly"],
  ["/prayer-times/12345/%64aily/", "daily"],
  ["/prayer-times/12345/weekly?startDate=2027-01-01", "weekly"],
  ["/prayer-times/12345/monthly", "monthly"],
  ["/prayer-times/12345/yearly", "yearly"],
  ["/prayer-times/12345/daily?startDate=2027-01-01&endDate=2027-02-01", "range"],
  ["/prayer-times/12345/range", "range"],
  ["/prayer-times/12345/private-value", "unknown"],
  ["/prayer-times/12345/%ZZ", "unknown"],
  ["/v2/districts/12345/prayer-times/today", "daily"],
  ["/v2/districts/12345/prayer-times/week", "weekly"],
  ["/v2/districts/12345/prayer-times/month", "monthly"],
  ["/v2/districts/12345/prayer-times/year", "yearly"],
  ["/v2/districts/12345/prayer-times?from=2027-01-01&to=2027-02-01", "range"],
  ["/v2/times?lat=37.54321&lon=44.23456", "daily"],
  ["/v2/times?period=yearly", "yearly"],
  ["/v2/times?period=weekly&from=2027-01-01&to=2027-02-01", "range"],
  ["/v2/times?period=private-value", "unknown"],
  ["/v2/times?period=daily&period=weekly", "unknown"],
  ["/v2/times?from=2027-01-01", "unknown"],
  ["/v2/times/next", undefined],
  ["/v2/countries?period=daily", undefined],
])("logs only a normalized period before routing: %s", async (path, expected) => {
  const early = express();
  early.use(requestLoggingMiddleware, (req, res) => res.set("X-Cache", "HIT").end());
  await request(early).get("/api" + path).expect(200);
  const data = logger.info.mock.calls[0][1];
  expect(data.prayerPeriod).toBe(expected);
  expect(JSON.stringify(data)).not.toMatch(/\/12345|37\.54321|44\.23456|private-value|2027-0[12]-01(?!T)/);
  const doc = new Log({ ...data, level: "info", message: "Request Logged" });
  await doc.validate();
  expect(doc.prayerPeriod).toBe(expected);
});

test.each([
  ["/locations/countries", "countries"],
  ["/locations/%73tates/?countryId=private-value", "states"],
  ["/locations/districts?stateId=private-value", "districts"],
  ["/locations/countries/private-value", "countries"],
  ["/locations/states/private-value", "states"],
  ["/locations/search/districts?q=private-value", "districts"],
  ["/locations/private-value/countries", "unknown"],
  ["/locations/%ZZ", "unknown"],
  ["/v2/countries", "countries"],
  ["/v2/countries/private-value", "countries"],
  ["/v2/countries/private-value/states", "states"],
  ["/v2/states/private-value", "states"],
  ["/v2/states/private-value/districts", "districts"],
  ["/v2/districts/private-value", "districts"],
  ["/v2/search?type=states&q=private-value", "states"],
  ["/v2/search?type=private-value", "unknown"],
  ["/v2/search?type=countries&type=states", "unknown"],
  ["/v2/locations/countries", "countries"],
  ["/v2/locations/countries/private-value", "countries"],
  ["/v2/locations/districts?countryId=private-value", "districts"],
  ["/v2/locations/districts/private-value", "districts"],
  ["/v2/locations/search?q=private-value", "districts"],
  ["/v2/locations/nearest?lat=37.54321&lon=44.23456", "districts"],
  ["/v2/districts/private-value/prayer-times/year", undefined],
  ["/v2/times?district=private-value&type=states", undefined],
])("logs only the location category before routing: %s", async (path, expected) => {
  const early = express();
  early.use(requestLoggingMiddleware, (req, res) => res.set("X-Cache", "COALESCED").end());
  await request(early).get("/api" + path).expect(200);
  const data = logger.info.mock.calls[0][1];
  expect(data.locationType).toBe(expected);
  expect(JSON.stringify(data)).not.toMatch(/37\.54321|44\.23456|private-value|%ZZ/);
  const doc = new Log({ ...data, level: "info", message: "Request Logged" });
  await doc.validate();
  expect(doc.locationType).toBe(expected);
});

test.each(["general", "miss"])("keeps the location type but not the ID for %s limits", async scope => {
  const early = express();
  early.use(requestLoggingMiddleware, (req, res) => res.set("X-RateLimit-Scope", scope).sendStatus(429));
  await request(early).get("/api/locations/districts?stateId=private-value").expect(429);
  expect(failure(429)).toMatchObject({
    url: "/api/locations/{type}", locationType: "districts", rateLimitScope: scope,
  });
});

test("MongoDB rejects unrecognized location categories", async () => {
  const doc = new Log({ timestamp: new Date(), level: "info", message: "Request Logged", locationType: "private-value" });
  await expect(doc.validate()).rejects.toMatchObject({ errors: { locationType: expect.anything() } });
});
