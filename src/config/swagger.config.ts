export const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "Ezan Vakti API - İmsakiyem",
      version: require("../../package.json").version,
      license: {
        name: require("../../package.json").license,
        url: "https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/blob/main/LICENSE",
      },
      description: "Diyanet İşleri Başkanlığı kaynaklı namaz vakitleri ve konumlar.\n\n" +
        "Canlı API: IP başına son 300 saniyede 3.000 genel istek, bunların içinde en fazla 600 önbellek dışı API isteği. HIT ve COALESCED yalnızca genel kotaya dahildir. 429 durumunda X-RateLimit-Scope (general veya miss) ve Retry-After başlıklarını kontrol edin.\n\n" +
        "[Gizlilik politikası](https://ezanvakti.imsakiyem.com/privacy) · [Privacy policy](https://ezanvakti.imsakiyem.com/privacy/en) · [GitHub](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api)",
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
