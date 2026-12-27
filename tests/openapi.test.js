const { swaggerSpec } = require("../dist/config/swagger.config");
const { toTimeRow } = require("../dist/utils/v2-location.util");
const { geoSchemas } = require("../dist/validations/v2/geo.validation");
const fs = require("node:fs");
const { renderMarkdown } = require("../dist/utils/markdown.util");
const { marked } = require("marked");

test("all OpenAPI references resolve and legacy endpoints are retained", () => {
  expect(swaggerSpec.info.version).toBe(require("../package.json").version);
  expect(Object.keys(swaggerSpec.paths)).toHaveLength(21);
  for (const path of Object.values(swaggerSpec.paths)) {
    expect(path.get.responses[429].headers["X-RateLimit-Scope"].schema.enum).toEqual(["general", "miss"]);
  }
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
  expect(doc).toContain("https://ezanvakti.imsakiyem.com/privacy");
  expect(doc).toContain("/api/v2/locations/nearest?lat=37.54627&lon=44.25827");
});

test("mobile SDK examples and installation links are available without authentication", () => {
  const portal = "https://developer.imsakiyem.com/";
  const operation = swaggerSpec.paths["/api/v2/times"].get;
  expect(operation.security ?? swaggerSpec.security).toContainEqual({});
  expect(swaggerSpec.externalDocs.url).toBe(portal);
  const tr = renderMarkdown("README.md", "tr");
  const en = renderMarkdown("README.en.md", "en");
  const intro = marked.parse(swaggerSpec.info.description);
  for (const html of [tr, en, intro]) {
    expect(html).toContain(`href="${portal}"`);
    for (const platform of ["android", "ios"]) {
      expect(html).toContain(`href="${portal}sdk#${platform}"`);
      expect(html).toContain(`href="https://github.com/karademirmustafa/imsakiyem-${platform}"`);
    }
  }
  expect(tr).toContain("API anahtarı");
  expect(en).toContain("without an API key");
  expect(intro).toContain("anahtarsız");
  expect(intro).toContain("without an API key");
  const path = "/api/v2/times?district=9509&period=daily";
  expect(operation.description).toContain("GET " + path);
  const query = Object.fromEntries(new URL(path, swaggerSpec.servers[0].url).searchParams);
  expect(geoSchemas.times.query.validate(query).error).toBeUndefined();
  for (const html of [tr, en]) {
    expect(html).toContain("language-kotlin");
    expect(html).toContain("language-swift");
    expect(html.replaceAll("&amp;", "&")).toContain(`href="${swaggerSpec.servers[0].url}${path}"`);
  }
});

test.each(["tr", "en"])("published privacy notice is readable in %s", lang => {
  const html = renderMarkdown(lang === "tr" ? "PRIVACY.md" : "PRIVACY.en.md", lang);
  expect(html).toContain(lang === "tr" ? "Gizlilik Politikası" : "Privacy Policy");
  expect(html).toContain(lang === "tr" ? "14 gün" : "14-day");
  expect(html).toContain("mailto:karademirbayburt@gmail.com");
  expect(swaggerSpec.info.description).toContain("https://ezanvakti.imsakiyem.com/privacy");
});
