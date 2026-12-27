export const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "Ezan Vakti API - İmsakiyem",
      version: require("../../package.json").version,
      license: {
        name: require("../../package.json").license,
        url: "https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/blob/main/LICENSE",
      },
      description: "Diyanet İşleri Başkanlığı kaynaklı namaz vakitleri ve konumlar.\n\n[Gizlilik politikası](https://ezanvakti.imsakiyem.com/privacy) · [Privacy policy](https://ezanvakti.imsakiyem.com/privacy/en) · [GitHub](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api)",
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
