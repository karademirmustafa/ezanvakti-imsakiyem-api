import rateLimit, { RateLimitInfo } from "express-rate-limit";
import { Request, Response, NextFunction } from "express";
import { createHmac, randomBytes } from "node:crypto";
import { MESSAGES } from "../constants/messages.constants";
import { SlidingWindowStore } from "../utils/sliding-window.store";

const rateLimitKey = randomBytes(32);
const keyGenerator = (req: Request) =>
  createHmac("sha256", rateLimitKey).update(req.ip || "unknown").digest("hex");

function positiveInt(value: string | undefined, fallback: number) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
}

const windowMs = positiveInt(process.env.RATE_LIMIT_WINDOW_MS, 300000);
const max = positiveInt(process.env.RATE_LIMIT_MAX, 100);
const missMax = positiveInt(process.env.RATE_LIMIT_MISS_MAX, max);

function retrySeconds(info: RateLimitInfo) {
  return Math.max(1, Math.ceil((info.resetTime.getTime() - Date.now()) / 1000));
}

function createLimiter(scope: "general" | "miss", limit: number) {
  const property = scope === "general" ? "rateLimit" : "missRateLimit";
  return rateLimit({
    windowMs,
    limit,
    keyGenerator,
    store: new SlidingWindowStore(windowMs, limit),
    requestPropertyName: property,
    standardHeaders: scope === "general",
    legacyHeaders: false,
    handler(req, res) {
      const info: RateLimitInfo = req[property];
      const wait = retrySeconds(info);
      res.set("Cache-Control", "no-store");
      res.set("RateLimit-Policy", limit + ";w=" + Math.ceil(windowMs / 1000));
      res.set("RateLimit-Limit", String(limit));
      res.set("RateLimit-Remaining", "0");
      res.set("RateLimit-Reset", String(wait));
      res.set("Retry-After", String(wait));
      res.set("X-RateLimit-Scope", scope);
      res.status(429).send(MESSAGES.ERROR.RATE_LIMIT_EXCEEDED);
    },
  });
}

export const rateLimiter = createLimiter("general", max);
const missLimiter = createLimiter("miss", missMax);

export function missRateLimiter(req: Request, res: Response, next: NextFunction) {
  missLimiter(req, res, err => {
    if (err) return next(err);
    const info: RateLimitInfo = req["missRateLimit"];
    res.set("X-RateLimit-Miss-Limit", String(info.limit));
    res.set("X-RateLimit-Miss-Remaining", String(info.remaining));
    res.set("X-RateLimit-Miss-Reset", String(retrySeconds(info)));
    next();
  });
}
