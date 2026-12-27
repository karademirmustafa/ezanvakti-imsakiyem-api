import fs from "fs";
import path from "path";
import { marked } from "marked";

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
    const title = path.basename(filePath).startsWith("PRIVACY.")
      ? (lang === "tr" ? "Gizlilik Politikası" : "Privacy Policy")
      : path.basename(path.dirname(filePath)) === "prayer-times"
        ? (lang === "tr" ? "Açık veri" : "Open data")
        : (lang === "tr" ? "Dokümantasyon" : "Documentation");

    return `
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>İmsakiyem API | ${title}</title>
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
        ${htmlContent}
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
