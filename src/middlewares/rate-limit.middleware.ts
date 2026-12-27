import rateLimit from "express-rate-limit";
import { createHmac, randomBytes } from "node:crypto";
import { MESSAGES } from "../constants/messages.constants";

const rateLimitKey = randomBytes(32);

export const rateLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 5 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  message: MESSAGES.ERROR.RATE_LIMIT_EXCEEDED,
  keyGenerator: req => createHmac("sha256", rateLimitKey).update(req.ip || "unknown").digest("hex"),
  standardHeaders: true,
  legacyHeaders: false
});
