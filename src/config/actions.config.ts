import { swaggerSpec } from "./swagger.config";

const string = { type: "string" };
const clock = { type: ["string", "null"], description: "Local HH:mm or null" };
const location = {
  type: "object",
  properties: {
    district_id: string, label: string, name: string, timezone: string,
    match: { type: "object", properties: { distance_km: { type: "number" } } },
  },
};
const places = { type: "array", items: location };
const event = {
  type: ["object", "null"],
  properties: {
    name: string, time: string, at: { type: "string", format: "date-time" },
    remaining_seconds: { type: "integer" },
  },
};
const schedule = {
  type: "object",
  properties: {
    location,
    source: { type: "object", properties: { provider: string, center_district_id: string } },
    times: {
      type: "array",
      items: {
        type: "object",
        properties: {
          date: { type: "string", format: "date" },
          imsak: clock, gunes: clock, ogle: clock, ikindi: clock, aksam: clock, yatsi: clock,
          flags: { type: "array", items: string },
          hijri: { type: ["object", "null"], properties: {
            year: { type: "integer" }, month: { type: "integer" }, day: { type: "integer" }, month_name: string,
          } },
        },
      },
    },
  },
};

const operations = [
  ["/api/v2/locations/search", "searchDistricts", "Search by place name (2-80 characters). Optional country ID, not ISO. Let the user choose a district_id.", places],
  ["/api/v2/locations/nearest", "nearestDistricts", "Find nearby districts only with permission to send coordinates. Confirm the match.", places],
  ["/api/v2/times", "prayerTimes", "Use district OR consented lat and lon. Default local today. Choose date and period, or from and to inclusive (max 366 days). Prefer small ranges. Never infer missing times.", schedule],
  ["/api/v2/times/next", "nextPrayer", "Current and next event now. Use district OR consented lat and lon. Either event may be null.", {
    type: "object", properties: { location, now: string, current: event, next: event },
  }],
] as const;

export const actionsSpec = {
  openapi: "3.1.0",
  info: { title: "İmsakiyem Prayer Times", version: swaggerSpec.info.version },
  servers: [swaggerSpec.servers[0]],
  security: [],
  paths: Object.fromEntries(operations.map(([path, operationId, description, data]) => {
    const { parameters, responses } = swaggerSpec.paths[path].get;
    return [path, {
      get: {
        operationId, description, parameters,
        responses: {
          ...responses,
          200: {
            description: "Success",
            content: { "application/json": { schema: {
              type: "object",
              properties: {
                success: { type: "boolean" }, data,
                meta: { type: "object", properties: { timezone: string, count: { type: "integer" } } },
              },
            } } },
          },
        },
      },
    }];
  })),
};
