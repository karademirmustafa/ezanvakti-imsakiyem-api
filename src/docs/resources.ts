import { Application } from "express";
import { readFileSync } from "node:fs";
import path from "node:path";
import { actionsSpec } from "../config/actions.config";
import { origin, pages } from "./pages";

export function registerResources(app: Application) {
  const read = (name: string) => readFileSync(path.resolve(__dirname, "../..", name), "utf8");
  const skill = read("skills/imsakiyem-api/SKILL.md");
  const index = read("llms.txt");
  const sitemap = Object.values(pages).flatMap(page => [page.tr, page.en])
    .map(([url]) => `<url><loc>${origin}${url}</loc></url>`).join("\n");
  const serve = (url: string, type: string, body: string) => {
    app.get(url, (_req, res) => {
      res.set("Cache-Control", "public, max-age=300").type(type).send(body);
    });
  };
  serve("/robots.txt", "text/plain", `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  serve("/sitemap.xml", "application/xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`);
  serve("/llms.txt", "text/plain", index);
  serve("/llms-full.txt", "text/plain", [
    index, skill, read("README.md"), read("README.en.md"),
    read("open-data/prayer-times/README.md"), read("open-data/prayer-times/README.en.md"),
  ].join("\n\n"));
  serve("/skills/imsakiyem-api/SKILL.md", "text/markdown", skill);
  serve("/SKILL.md", "text/markdown", skill);
  serve("/samples/prayer-times.2027.json", "application/json", read("samples/prayer-times.2027.json"));
  serve("/openapi/actions.json", "application/json", JSON.stringify(actionsSpec));
}
