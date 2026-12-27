import { createHash } from "node:crypto";
import moment from "moment-timezone";
import { resolveLanguage } from "../utils/language.util";
import { Request, Response, NextFunction } from "express";
import { getFromCache, setToCache } from "../utils/redis.util";
import { prayerPeriod } from "../utils/request-route.util";
import { Cached, decodeEntry, encodeEntry } from "../utils/cache-entry.util";
import { cacheRevision } from "../utils/cache-revision.util";
import { PrayerTimePeriods } from "../constants/enums";
import { DEFAULT_TZ } from "../utils/v2-dates.util";

export const cacheMiddleware = (
  keyPrefix: string,
  ttlInSeconds: number = 3600
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = `${keyPrefix}:${req.originalUrl}`;

      const cachedData = await getFromCache(key);
      if (cachedData) {
        return res.success(JSON.parse(cachedData));
      }

      res.locals.cacheKey = key;
      res.locals.ttlInSeconds = ttlInSeconds;
      next();
    } catch (error) {
      console.error("Cache middleware error:", error);
      next();
    }
  };
};

const pending = new Map<string, Promise<Cached | null>>();
const day = 86400;
const week = day * 7;

function responseTTL(req: Request, body: any, period: string | undefined): number {
  const path = req.path.toLowerCase().replace(/\/$/, "");
  const short = Number(process.env.SHORT_CACHE_TIME || 3600);
  const long = Number(process.env.LONG_CACHE_TIME || week);
  if (path === "/api/v2/times/next") {
    return Math.min(short, 15, body.data?.next?.remaining_seconds ?? 15);
  }
  if (!period) {
    return path.includes("/search") || path.endsWith("/nearest") ? Math.min(short, long) : long;
  }
  const times = Array.isArray(body.data) ? body.data : body.data?.times;
  if (!times?.length) return 0;
  const timezone = body.meta?.timezone || body.data?.location?.district?.timezone || DEFAULT_TZ;
  const start = moment.tz(req.startTime ?? Date.now(), timezone);
  const until = (unit: "day" | "month" | "year") =>
    Math.floor((start.add(1, unit).startOf(unit).valueOf() - Date.now()) / 1000);
  switch (period) {
    case PrayerTimePeriods.YEARLY: {
      const ttl = Math.min(week, Number(process.env.YEARLY_CACHE_TIME || week));
      const fixed = path === "/api/v2/times" ? req.query.date :
        path.startsWith("/api/prayer-times/") && req.query.startDate;
      return fixed ? ttl : Math.min(ttl, until("year"));
    }
    case PrayerTimePeriods.MONTHLY:
      return Math.min(day, until("month"));
    case PrayerTimePeriods.DAILY:
    case PrayerTimePeriods.WEEKLY:
      return until("day");
    default:
      return Math.min(short, until("day"));
  }
}

export const globalCacheMiddleware = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!/^\/api\/(locations|prayer-times|v2)\//i.test(req.path)) return next();

    const compact = /^\/api\/v2\/(locations|times)(\/|$)/i.test(req.path);
    res.locals.compactV2 = compact;
    if (compact) {
      res.set("X-API-Version", "2");
      res.set("Cache-Control", "no-store");
    }
    const v2 = /^\/api\/v2\//i.test(req.path);
    if (v2) res.vary("Accept-Language");
    if (req.method !== "GET") return next();
    const lang = v2 ? resolveLanguage(req) : "";
    const geo = req.query.lat !== undefined || req.query.lon !== undefined;
    const revision = await cacheRevision();
    if (res.destroyed) return;
    const key = (geo ? "api:2:geo:" : "api:2:") + createHash("sha256").update(revision + lang + ":" + req.originalUrl).digest("hex");
    const cacheControl = (ttl: number) => geo ? "no-store" : `public, max-age=${Math.min(3600, ttl)}`;
    if (geo) res.set("Cache-Control", "no-store");

    function serve(entry: Cached, source: string) {
      const ttl = Math.floor((entry.expires - Date.now()) / 1000);
      if (entry.expires <= Date.now()) return false;
      const data = compact ? entry.body : JSON.parse(entry.body);
      res.set("X-Cache", source);
      if (compact) {
        res.set("Cache-Control", cacheControl(ttl));
        res.type("application/json").send(entry.body);
      } else {
        res.json(data);
      }
      return true;
    }

    const waiting = pending.get(key);
    if (waiting) {
      const result = await waiting;
      if (res.destroyed) return;
      if (!result || !serve(result, "COALESCED")) {
        res.set("X-Cache", "MISS");
        next();
      }
      return;
    }

    let complete: (value: Cached | null) => void;
    const promise = new Promise<Cached | null>(resolve => { complete = resolve; });
    pending.set(key, promise);
    function finish(result: Cached | null) {
      if (pending.get(key) !== promise) return;
      pending.delete(key);
      complete(result);
    }
    const onAbort = () => finish(null);
    res.once("close", onAbort);
    try {
      const raw = await getFromCache(key);
      if (res.destroyed) return;
      if (raw) {
        const entry = await decodeEntry(raw);
        if (res.destroyed) return;
        if (entry && serve(entry, "HIT")) {
          finish(entry);
          return;
        }
      }
    } catch {
    }
    res.set("X-Cache", "MISS");
    const json = res.json.bind(res);
    res.json = (body: any) => {
      if (res.statusCode !== 200 || body?.success !== true) {
        finish(null);
        return json(body);
      }
      const period = prayerPeriod(req);
      const ttl = Math.floor(Math.min(responseTTL(req, body, period), geo ? 300 : Infinity));
      if (!Number.isSafeInteger(ttl) || ttl <= 0) {
        finish(null);
        return json(body);
      }
      const entry = { body: JSON.stringify(body), expires: Date.now() + ttl * 1000 };
      void encodeEntry(entry, period === PrayerTimePeriods.YEARLY)
        .then(value => setToCache(key, value, ttl))
        .catch(() => undefined)
        .finally(() => finish(entry));
      res.removeListener("close", onAbort);
      if (compact) {
        res.set("Cache-Control", cacheControl(ttl));
        return res.type("application/json").send(entry.body);
      }
      return json(body);
    };
    next();
  };
};
