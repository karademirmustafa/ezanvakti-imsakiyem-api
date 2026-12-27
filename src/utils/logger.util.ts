import * as winston from "winston";
import "winston-daily-rotate-file";
import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { STATUS_CODES } from "node:http";
import { V2Error } from "../errors/v2.error";
import { locationType, prayerPeriod, routeTemplate } from "./request-route.util";

const logger = winston.createLogger({
  levels: winston.config.syslog.levels,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.DailyRotateFile({
      filename: "logs/requests-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: "info",
      zippedArchive: true,
      maxSize: "20m",
      maxFiles: "14d",
    }),
    new winston.transports.DailyRotateFile({
      filename: "logs/errors-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: "error",
      zippedArchive: true,
      maxSize: "20m",
      maxFiles: "14d",
    }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
      handleExceptions: true,
    })
  );
}

const getLogData = (req: Request, res: Response, responseCode: number) => {
  const responseTime = req.startTime ? Date.now() - req.startTime : undefined;
  const requestId = !req.headers["x-request-id"] && req.id ? req.id : randomUUID();
  const failed = responseCode >= 400;
  const error = res.locals.requestError;
  const errorName = error instanceof V2Error ? error.code : error?.name;
  const url = routeTemplate(req);
  return {
    timestamp: new Date().toISOString(),
    logVersion: 2,
    requestId,
    method: req.method,
    url,
    locationType: locationType(req, url),
    prayerPeriod: prayerPeriod(req, url),
    responseCode,
    responseTime,
    cacheStatus: res.get("X-Cache") || "BYPASS",
    retryAfter: res.get("Retry-After"),
    rateLimitScope: res.get("X-RateLimit-Scope"),
    error: failed ? {
      name: responseCode === 499 ? "ConnectionClosed" :
        (typeof errorName === "string" && /^[A-Za-z_]{1,64}$/.test(errorName) ? errorName : "HttpError"),
      message: responseCode === 499 ? "Connection closed before finish" : STATUS_CODES[responseCode],
    } : undefined,
    contentLength: res.get("Content-Length"),
  };
};

export { logger, getLogData };
