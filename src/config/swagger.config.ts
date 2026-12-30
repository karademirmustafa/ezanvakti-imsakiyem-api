export const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "Ezan Vakti API - İmsakiyem",
      version: require("../../package.json").version,
      license: {
        name: require("../../package.json").license,
        url: "https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/blob/main/LICENSE",
      },
      description: [
        "Diyanet İşleri Başkanlığı kaynaklı namaz vakitleri ve konumlar. / Prayer times and locations from Türkiye’s Presidency of Religious Affairs.",
        "[Entegrasyon / Integration](https://ezanvakti.imsakiyem.com/skills/imsakiyem-api/SKILL.md) · [llms.txt](https://ezanvakti.imsakiyem.com/llms.txt) · [GPT Actions](https://ezanvakti.imsakiyem.com/openapi/actions.json) · [Örnek JSON / Offline sample](https://ezanvakti.imsakiyem.com/samples/prayer-times.2027.json)",
        "**Mobil SDK’lar / Mobile SDKs**",
        "- Android (Kotlin): [Kurulum / Setup](https://developer.imsakiyem.com/sdk#android) · [GitHub](https://github.com/karademirmustafa/imsakiyem-android)\n" +
        "- iOS (Swift): [Kurulum / Setup](https://developer.imsakiyem.com/sdk#ios) · [GitHub](https://github.com/karademirmustafa/imsakiyem-ios)",
        "[Türkçe örnekler](https://ezanvakti.imsakiyem.com/README.md) · [English examples](https://ezanvakti.imsakiyem.com/README.en.md) · [Canlı örnek / Live demo](https://imsakiyem.com/#mobil-sdk)",
        "**TR:** API ve SDK’lar anahtarsız çalışır. [Geliştirici portalından](https://developer.imsakiyem.com/) kendi sunucunuz için ek kota isteyebilirsiniz. Sunucu token’ını mobil uygulamaya gömmeyin.",
        "**EN:** The API and SDKs work without an API key. Use the [developer portal](https://developer.imsakiyem.com/) to request a higher quota for your backend. Never embed a server token in a mobile app.",
        "**Kotalar / Rate limits**",
        "IP başına son 300 saniyede 3.000 istek, bunların içinde en fazla 600 önbellek dışı API isteği. HIT ve COALESCED yalnızca genel kotaya dahildir. İsteğe bağlı `Authorization: Bearer TOKEN` ile IP kotası yerine ortak token kotaları uygulanır. 429 durumunda `X-RateLimit-Scope` (general veya miss) ve `Retry-After` başlıklarını kontrol edin.",
        "Each IP can make 3,000 requests per rolling 300 seconds, including up to 600 cache misses. HIT and COALESCED count only toward the general limit. Optional `Authorization: Bearer TOKEN` replaces IP limits with shared token quotas. On 429, check `X-RateLimit-Scope` (general or miss) and `Retry-After`.",
        "[Gizlilik politikası](https://ezanvakti.imsakiyem.com/privacy) · [Privacy policy](https://ezanvakti.imsakiyem.com/privacy/en) · [GitHub](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api)",
      ].join("\n\n"),
    },
    externalDocs: {
      description: "Geliştirici portalı / Developer portal",
      url: "https://developer.imsakiyem.com/",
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
