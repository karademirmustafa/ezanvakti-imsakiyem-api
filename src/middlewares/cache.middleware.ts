import { createHash } from "node:crypto";
import moment from "moment-timezone";
import { resolveLanguage } from "../utils/language.util";
import { Request, Response, NextFunction } from "express";
import { getFromCache, setToCache } from "../utils/redis.util";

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

type Cached = { body: string; expires: number };
const pending = new Map<string, Promise<Cached | null>>();

function responseTTL(req: Request, body: any): number {
  const path = req.path.toLowerCase().replace(/\/$/, "");
  const short = Number(process.env.SHORT_CACHE_TIME || 3600);
  const long = Number(process.env.LONG_CACHE_TIME || 86400);
  if (path === "/api/v2/times/next") {
    return Math.min(short, 15, body.data?.next?.remaining_seconds ?? 15);
  }
  if (!path.includes("/prayer-times") && path !== "/api/v2/times") {
    return path.startsWith("/api/v2/locations") ? Math.min(long, 3600) : long;
  }
  // A missing import must become visible on the next request.
  const times = Array.isArray(body.data) ? body.data : body.data?.times;
  if (!times?.length) return 0;
  const timezone = body.meta?.timezone || body.data?.location?.district?.timezone || "Europe/Istanbul";
  const now = moment.tz(timezone);
  const midnight = now.clone().add(1, "day").startOf("day").diff(now, "seconds");
  return Math.min(short, midnight, req.query.lat !== undefined ? 300 : short);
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
    // Keep coordinates out of Redis keys. The original URL is also used by v1 pagination links.
    const lang = v2 ? resolveLanguage(req) : "";
    const key = "api:2:" + createHash("sha256").update(lang + ":" + req.originalUrl).digest("hex");

    function serve(entry: Cached, source: string) {
      const ttl = Math.floor((entry.expires - Date.now()) / 1000);
      if (entry.expires <= Date.now()) return false;
      const data = compact ? entry.body : JSON.parse(entry.body);
      res.set("X-Cache", source);
      if (compact) {
        res.set("Cache-Control", `public, max-age=${ttl}`);
        res.type("application/json").send(entry.body);
      } else {
        // Reattach this request's identifiers, never those of the cache writer.
        res.json(data);
      }
      return true;
    }

    const waiting = pending.get(key);
    if (waiting) {
      const result = await waiting;
      if (!result || !serve(result, "COALESCED")) next();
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
        const entry = JSON.parse(raw);
        if (typeof entry?.body === "string" && Number.isFinite(entry.expires) && serve(entry, "HIT")) {
          finish(entry);
          return;
        }
      }
    } catch {
      // A malformed cache entry is replaceable from the database.
    }
    res.set("X-Cache", "MISS");
    const json = res.json.bind(res);
    res.json = (body: any) => {
      if (res.statusCode !== 200 || body?.success !== true) {
        finish(null);
        return json(body);
      }
      const ttl = Math.floor(responseTTL(req, body));
      if (!(ttl > 0)) {
        finish(null);
        return json(body);
      }
      const entry = { body: JSON.stringify(body), expires: Date.now() + ttl * 1000 };
      // The local promise spans the database query and Redis write, not just the lookup.
      void setToCache(key, JSON.stringify(entry), ttl).finally(() => finish(entry));
      res.removeListener("close", onAbort);
      if (compact) {
        res.set("Cache-Control", `public, max-age=${ttl}`);
        return res.type("application/json").send(entry.body);
      }
      return json(body);
    };
    next();
  };
};
