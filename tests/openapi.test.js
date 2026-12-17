const { swaggerSpec } = require("../dist/config/swagger.config");
const { toTimeRow } = require("../dist/utils/v2-location.util");
const { geoSchemas } = require("../dist/validations/v2/geo.validation");
const fs = require("node:fs");

test("all OpenAPI references resolve and legacy endpoints are retained", () => {
  expect(swaggerSpec.info.version).toBe(require("../package.json").version);
  expect(Object.keys(swaggerSpec.paths)).toHaveLength(21);
  for (const key of ["/api/prayer-times/{districtId}/{period}", "/api/locations/{type}",
      "/api/v2/locations/nearest", "/api/v2/times", "/api/v2/times/next"]) {
    expect(swaggerSpec.paths[key].get.responses[429].headers["Retry-After"]).toBeDefined();
  }
  JSON.stringify(swaggerSpec, (_, value) => {
    if (value?.$ref) expect(value.$ref.split("/").slice(1).reduce((o, k) => o?.[k], swaggerSpec)).toBeDefined();
    return value;
  });
});

test("coordinate and timetable examples use valid API parameters", () => {
  for (const [path, schema] of [["locations/nearest", "nearest"], ["times", "times"], ["times/next", "next"]]) {
    const params = swaggerSpec.paths["/api/v2/" + path].get.parameters;
    const input = Object.fromEntries(params.filter(p => p.example !== undefined).map(p => [p.name, p.example]));
    expect(geoSchemas[schema].query.validate(input).error).toBeUndefined();
  }
  const example = swaggerSpec.paths["/api/v2/times"].get.responses[200].content["application/json"].example;
  const [row] = example.data.times;
  expect(toTimeRow({ date: row.date, times: row, hijri_date: row.hijri })).toEqual(row);
});

test.each(["README.md", "README.en.md"])("%s links to the annual data and interactive API", file => {
  const doc = fs.readFileSync(file, "utf8");
  for (const year of [2025, 2026, 2027]) expect(doc).toContain("prayer-times." + year + ".json");
  expect(doc).toContain("/api-docs/json");
  expect(doc).toContain("/api/v2/locations/nearest?lat=37.54627&lon=44.25827");
});
