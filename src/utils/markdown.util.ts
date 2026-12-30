import fs from "fs";
import path from "path";
import { marked } from "marked";
import { origin, pages } from "../docs/pages";

export const renderMarkdown = (filePath: string, lang: string = "tr"): string => {
  try {
    if (!fs.existsSync(filePath)) {
      return `
        <!DOCTYPE html>
        <html lang="${lang}">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>File Not Found</title>
        </head>
        <body>
          <h1>${lang === "tr" ? "Dosya bulunamadı" : "File not found"}</h1>
          <p>${lang === "tr" ? "İstenen dosya bulunamadı." : "The requested file could not be found."}</p>
        </body>
        </html>
      `;
    }

    const fileContent = fs.readFileSync(filePath, "utf8");
    const htmlContent = marked.parse(fileContent);
    const page = path.basename(filePath).startsWith("PRIVACY.")
      ? pages.privacy
      : path.basename(path.dirname(filePath)) === "prayer-times"
        ? pages.data
        : pages.api;
    const [url, title, description] = lang === "en" ? page.en : page.tr;
    const canonical = origin + url;
    const schema = {
      "@context": "https://schema.org",
      "@type": page === pages.api ? "WebAPI" : page === pages.data ? "Dataset" : "WebPage",
      name: title, url: canonical, description, inLanguage: lang,
      ...(page === pages.api && { documentation: origin + "/api-docs/", isAccessibleForFree: true }),
    };

    return `
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <meta name="description" content="${description}">
        <link rel="canonical" href="${canonical}">
        <link rel="alternate" hreflang="tr" href="${origin}${page.tr[0]}">
        <link rel="alternate" hreflang="en" href="${origin}${page.en[0]}">
        <link rel="alternate" hreflang="x-default" href="${origin}${page.tr[0]}">
        <link rel="alternate" type="text/plain" href="${origin}/llms.txt" title="API reference">
        <meta property="og:title" content="${title}">
        <meta property="og:description" content="${description}">
        <meta property="og:type" content="website">
        <meta property="og:url" content="${canonical}">
        <meta property="og:site_name" content="İmsakiyem">
        <meta name="twitter:card" content="summary">
        <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
        <style>
          body {
            font-family: system-ui, sans-serif;
            line-height: 1.6;
            margin: 0 auto;
            color: #183831;
            max-width: 960px;
            padding: 20px;
            overflow-wrap: anywhere;
          }
          h1, h2, h3 {
            color: #333;
          }
          a {
            color: #006b61;
            text-underline-offset: 3px;
          }
          a:hover {
            text-decoration: underline;
          }
          blockquote {
            border-left: 3px solid #006b61;
            margin: 1rem 0;
            padding-left: 1rem;
          }
          table {
            display: block;
            overflow-x: auto;
            border-collapse: collapse;
          }
          td, th {
            text-align: left;
            padding: 8px 12px;
            border-bottom: 1px solid #d6e4e1;
          }
          th { background: #edf6f4; }
          tr td:first-child code { white-space: nowrap; }
          pre {
            background-color: #f4f4f4;
            padding: 10px;
            border-radius: 5px;
            overflow-x: auto;
          }
        </style>
      </head>
      <body>
        <main>${htmlContent}</main>
      </body>
    </html>
    `;
  } catch (error) {
    return `
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Error</title>
      </head>
      <body>
        <h1>${lang === "tr" ? "Sayfaya ulaşılamıyor" : "Page unavailable"}</h1>
        <p>${lang === "tr" ? "Bir hata oluştu." : "An error occurred."}</p>
      </body>
      </html>
    `;
  }
};
