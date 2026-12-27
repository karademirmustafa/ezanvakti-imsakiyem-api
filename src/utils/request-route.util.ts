import { Request } from "express";
import { PrayerTimePeriods, PrayerTimeScopes } from "../constants/enums";

const apiRoutes = Object.keys(require("../../src/docs/openapi.json").paths)
  .concat("/api/prayer-times/{districtId}")
  .map(template => ({
    template,
    pattern: new RegExp("^" + template.replace(/\{[^}]+\}/g, "[^/]+") + "/?$", "i"),
  }));

export function routeTemplate(req: Request): string {
  const path = req.originalUrl?.split("?", 1)[0];
  if (path && /^\/api\//i.test(path)) {
    return apiRoutes.find(route => route.pattern.test(path))?.template || "/api/unmatched";
  }
  const route = req.route?.path;
  return typeof route === "string" && route !== "*" ? route : "unmatched";
}

const periods = new Set<string>(Object.values(PrayerTimePeriods));
const scopePeriods = new Map<string, PrayerTimePeriods>([
  [PrayerTimeScopes.TODAY, PrayerTimePeriods.DAILY],
  [PrayerTimeScopes.WEEK, PrayerTimePeriods.WEEKLY],
  [PrayerTimeScopes.MONTH, PrayerTimePeriods.MONTHLY],
  [PrayerTimeScopes.YEAR, PrayerTimePeriods.YEARLY],
]);

function lastSegment(req: Request): string {
  const path = req.originalUrl.split("?", 1)[0].replace(/\/$/, "");
  try {
    return decodeURIComponent(path.slice(path.lastIndexOf("/") + 1));
  } catch {
    return "";
  }
}

export function prayerPeriod(req: Request, route = routeTemplate(req)) {
  const query = req.query || {};
  switch (route) {
    case "/api/prayer-times/{districtId}":
    case "/api/prayer-times/{districtId}/{period}": {
      if (query.startDate && query.endDate) return PrayerTimePeriods.RANGE;
      if (route.endsWith("{districtId}")) return PrayerTimePeriods.MONTHLY;
      const period = lastSegment(req);
      return periods.has(period) ? period : "unknown";
    }
    case "/api/v2/districts/{districtId}/prayer-times/{scope}":
      return scopePeriods.get(lastSegment(req).toLowerCase()) ?? "unknown";
    case "/api/v2/districts/{districtId}/prayer-times":
      return PrayerTimePeriods.RANGE;
    case "/api/v2/times": {
      if (query.from || query.to) return query.from && query.to ? PrayerTimePeriods.RANGE : "unknown";
      const period = query.period ?? PrayerTimePeriods.DAILY;
      return typeof period === "string" && periods.has(period) && period !== PrayerTimePeriods.RANGE
        ? period : "unknown";
    }
  }
}
