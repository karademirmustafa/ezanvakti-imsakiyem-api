const express = require("express");
const request = require("supertest");
const fs = require("node:fs");
const vm = require("node:vm");
const { registerResources } = require("../dist/docs/resources");
const { pages, origin } = require("../dist/docs/pages");
const { swaggerSpec } = require("../dist/config/swagger.config");
const { renderMarkdown } = require("../dist/utils/markdown.util");
const { geoSchemas } = require("../dist/validations/v2/geo.validation");

const app = express();
registerResources(app);
const skillPath = "/skills/imsakiyem-api/SKILL.md";

test("only published files are exposed and the index resolves to the integration resources", async () => {
  const index = await request(app).get("/llms.txt").expect(200).expect("Content-Type", /text\/plain/);
  const skill = await request(app).get(skillPath).expect(200).expect("Content-Type", /text\/markdown/);
  expect(skill.text).toBe(fs.readFileSync("skills/imsakiyem-api/SKILL.md", "utf8"));
  expect((await request(app).get("/SKILL.md")).text).toBe(skill.text);
  const full = await request(app).get("/llms-full.txt").expect(200);
  for (const file of ["README.md", "README.en.md"]) {
    expect(full.text).toContain(fs.readFileSync(file, "utf8"));
  }
  expect(full.text).toContain(skill.text);
  for (const path of [skillPath, "/llms-full.txt", "/openapi/actions.json", "/samples/prayer-times.2027.json"]) {
    expect(index.text).toContain(origin + path);
    await request(app).head(path).expect(200).expect("Cache-Control", /public/);
  }
  for (const path of ["/AGENTS.md", "/skills/other/SKILL.md", "/samples/.env", "/developer/admin.html"]) {
    await request(app).get(path).expect(404);
  }
});

test("skill code handles local JSON, direct API responses and non-JSON rate limits", async () => {
  const { text } = await request(app).get(skillPath);
  const { body } = await request(app).get("/samples/prayer-times.2027.json").expect(200);
  const context = vm.createContext({ URL, URLSearchParams, fetch: jest.fn() });
  for (const [, source] of text.matchAll(/```js\n([\s\S]*?)\n```/g)) vm.runInContext(source, context);
  expect(context.offlineDay(body, "9509", "2027-01-01").imsak).toBe("05:44");
  expect(context.offlineDay(body, 100008, "2027-01-01").imsak).toBe("06:33");
  expect(context.offlineDay(body, "9509", "2027-01-02")).toBeNull();
  expect(context.fetch).not.toHaveBeenCalled();
  const liveShape = swaggerSpec.paths["/api/v2/times"].get.responses[200].content["application/json"].example;
  context.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => liveShape });
  const result = await context.prayerTimes("9509", "2027-01-01");
  const url = context.fetch.mock.calls[0][0];
  expect(url.origin + url.pathname).toBe(origin + "/api/v2/times");
  expect(geoSchemas.times.query.validate(Object.fromEntries(url.searchParams)).error).toBeUndefined();
  expect(result.times[0].imsak).toBe("05:44");
  context.fetch.mockResolvedValueOnce({ status: 429, headers: new Map([["Retry-After", "19"]]) });
  await expect(context.prayerTimes("9509", undefined, "daily", "en", "http://127.0.0.1:3000"))
    .rejects.toMatchObject({ retryAfter: "19" });
  expect(context.fetch.mock.calls[1][0].origin).toBe("http://127.0.0.1:3000");
  expect(context.fetch).toHaveBeenCalledTimes(2);
});

test("actions expose only four anonymous GET operations using production parameters", async () => {
  const { body } = await request(app).get("/openapi/actions.json").expect(200);
  expect(body.servers.map(s => s.url)).toEqual([origin]);
  expect(body.security).toEqual([]);
  expect(body.components?.securitySchemes).toBeUndefined();
  const ids = [];
  for (const [route, item] of Object.entries(body.paths)) {
    expect(Object.keys(item)).toEqual(["get"]);
    expect(item.get.parameters).toEqual(swaggerSpec.paths[route].get.parameters);
    expect(item.get.security).toBeUndefined();
    expect(item.get.responses[429].headers["Retry-After"]).toBeDefined();
    ids.push(item.get.operationId);
  }
  expect(ids.sort()).toEqual(["nearestDistricts", "nextPrayer", "prayerTimes", "searchDistricts"]);
  expect(JSON.stringify(body)).not.toContain("$ref");
});

test("sitemap, language links and structured URLs agree on canonical pages", async () => {
  const robots = await request(app).get("/robots.txt").expect(200);
  expect(robots.text).toContain("Sitemap: " + origin + "/sitemap.xml");
  const map = await request(app).get("/sitemap.xml").expect(200).expect("Content-Type", /xml/);
  const urls = [...map.text.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  expect(new Set(urls).size).toEqual(6);
  for (const [name, page] of Object.entries(pages)) {
    for (const lang of ["tr", "en"]) {
      const file = (name === "data" ? "open-data/prayer-times/" : "") +
        (name === "privacy" ? "PRIVACY" : "README") + (lang === "en" ? ".en" : "") + ".md";
      const html = renderMarkdown(file, lang);
      const schema = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
      expect(schema.url).toBe(origin + page[lang][0]);
      expect(urls).toContain(schema.url);
      expect(html).toContain(`rel="canonical" href="${schema.url}"`);
      for (const tag of ["tr", "en"]) expect(html).toContain(`hreflang="${tag}" href="${origin + page[tag][0]}"`);
    }
  }
});
