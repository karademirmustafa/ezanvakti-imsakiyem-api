export const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "Ezan Vakti API - İmsakiyem",
      version: require("../../package.json").version,
      license: {
        name: require("../../package.json").license,
        url: "https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/blob/main/LICENSE",
      },
      description: "T.C. Diyanet İşleri Başkanlığı tarafından yayınlanan, dünya genelindeki ülkelerin ezan vakitlerini haftalık, aylık ve yıllık olarak sunan API hizmetidir.Kaynak kodlarına GitHub üzerinden ulaşabilirsiniz: [GitHub Repository](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api)",
    },
    servers: [
      {
        url: "https://ezanvakti.imsakiyem.com",
        description: "Production server",
      },
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    ...require("../../src/docs/openapi.json"),
};
