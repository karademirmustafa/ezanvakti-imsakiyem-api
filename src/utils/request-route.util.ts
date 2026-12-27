import { Request } from "express";
import { LocationTypes, PrayerTimePeriods, PrayerTimeScopes } from "../constants/enums";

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

function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

function lastSegment(req: Request): string {
  const path = req.originalUrl.split("?", 1)[0].replace(/\/$/, "");
  return decodeSegment(path.slice(path.lastIndexOf("/") + 1));
}

const locationTypes = Object.values(LocationTypes);

function knownLocationType(value: unknown): LocationTypes | "unknown" {
  return locationTypes.find(type => type === value) ?? "unknown";
}

export function locationType(req: Request, route: string) {
  switch (route) {
    case "/api/locations/{type}":
    case "/api/locations/search/{type}":
      return knownLocationType(lastSegment(req));
    case "/api/locations/{type}/{id}":
      return knownLocationType(decodeSegment(req.originalUrl.split("/", 4)[3]));
    case "/api/v2/search":
      return knownLocationType(req.query?.type);
    case "/api/v2/countries":
    case "/api/v2/countries/{countryId}":
    case "/api/v2/locations/countries":
    case "/api/v2/locations/countries/{id}":
      return LocationTypes.COUNTRIES;
    case "/api/v2/countries/{countryId}/states":
    case "/api/v2/states/{stateId}":
      return LocationTypes.STATES;
    case "/api/v2/states/{stateId}/districts":
    case "/api/v2/districts/{districtId}":
    case "/api/v2/locations/districts":
    case "/api/v2/locations/districts/{id}":
    case "/api/v2/locations/search":
    case "/api/v2/locations/nearest":
      return LocationTypes.DISTRICTS;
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
