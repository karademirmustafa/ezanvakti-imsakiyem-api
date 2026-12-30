export const origin = "https://ezanvakti.imsakiyem.com";

export const pages = {
  api: {
    tr: ["/", "İmsakiyem Namaz Vakitleri API | Ezan Vakti", "İlçe veya koordinatla Diyanet kaynaklı günlük, haftalık, aylık ve yıllık namaz vakitleri. Ücretsiz API, çevrimdışı JSON ve mobil SDK örnekleri."],
    en: ["/README.en.md", "İmsakiyem Prayer Times API | Districts and GPS", "Find Diyanet prayer times by district or coordinates. Explore the free API, offline JSON, Android and iOS SDKs and code examples."],
  },
  privacy: {
    tr: ["/privacy", "Gizlilik Politikası | İmsakiyem API", "İmsakiyem API'nin konum verileri, teknik kayıtlar ve kota başvurularını nasıl işlediğini öğrenin."],
    en: ["/privacy/en", "Privacy Policy | İmsakiyem API", "How İmsakiyem handles location data, technical logs and developer quota requests."],
  },
  data: {
    tr: ["/open-data/prayer-times/README.md", "Türkiye ve KKTC Namaz Vakitleri JSON | İmsakiyem", "2025, 2026 ve 2027 yıllık namaz vakitleri, ilçe listeleri ve çevrimdışı JSON kullanım örnekleri."],
    en: ["/open-data/prayer-times/README.en.md", "Prayer Times JSON for Türkiye and Northern Cyprus | İmsakiyem", "Download 2025, 2026 and 2027 prayer times, district lists and offline JSON examples."],
  },
} as const;
