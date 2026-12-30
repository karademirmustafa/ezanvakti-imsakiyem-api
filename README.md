# İmsakiyem Namaz Vakitleri API
---
*v1.1.0 | Belge güncellemesi: 31 Aralık 2026*

İlçe adı veya koordinatla Diyanet kaynaklı günlük, haftalık, aylık ve yıllık namaz vakitlerini alın. API ücretsizdir ve anahtar gerektirmez. Çevrimdışı kullanım için [Türkiye ve KKTC yıllık JSON dosyaları](open-data/prayer-times/README.md) da mevcuttur.

[Gizlilik politikası](https://ezanvakti.imsakiyem.com/privacy) · [Privacy policy](https://ezanvakti.imsakiyem.com/privacy/en)

[Swagger UI](https://ezanvakti.imsakiyem.com/api-docs/) · [OpenAPI JSON](https://ezanvakti.imsakiyem.com/api-docs/json) · [2025 JSON](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.0.0/prayer-times.2025.json) · [2026 JSON](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.0.0/prayer-times.2026.json) · [2027 JSON](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.1.0/prayer-times.2027.json)

**2027 namaz vakitleri (Türkiye ve KKTC):** 373.395 kaydın `updated_at` alanına göre veritabanındaki son güncelleme **25 Ekim 2026 saat 20:39:28**. JSON dosyası **17 Aralık 2026 saat 18:55:47** tarihinde oluşturuldu. Saatler Türkiye saatidir (UTC+3). Bunlar Diyanet'in yayım tarihini değil, kendi kayıt ve dışa aktarım tarihlerimizi gösterir.

**Language / Dil:** [🇹🇷 Türkçe](README.md) | [🇬🇧 English](README.en.md)
---

## Kod asistanıyla hızlı başlangıç

[SKILL.md](https://ezanvakti.imsakiyem.com/skills/imsakiyem-api/SKILL.md) · [llms.txt](https://ezanvakti.imsakiyem.com/llms.txt) · [Tam metin](https://ezanvakti.imsakiyem.com/llms-full.txt) · [Örnek JSON](https://ezanvakti.imsakiyem.com/samples/prayer-times.2027.json)

**Doğrudan API:** ChatGPT, Claude veya Gemini’ye şu isteği verin. Bağlantı okuyamıyorsa SKILL.md dosyasını sohbete ekleyin.

> https://ezanvakti.imsakiyem.com/llms.txt rehberini kullan. Mevcut uygulamamda ilçe araması ve günlük namaz vakitlerini ekle. Yüksekova için 1 Ocak 2027’yi test et. Anahtar isteme. Vakitleri ilçenin yerel saatinde göster, eksik saatleri ve 429 yanıtını işle.

**Yerel JSON:** İndirdiğiniz yıllık dosyayla veya iki kayıtlık örnekle, dosyaya erişebilen bir kod asistanında:

> Ağ isteği göndermeden yerel prayer-times.2027.json dosyasını oku. data dizisinde district_id değeri "9509" ve tarihi 2027-01-01 olan kaydı bul. times alanındaki altı vakti göster. Tarihi UTC’ye dönüştürme. Dosya büyükse akış halinde işle. İmsak 05:44 olmalı.

**Proje kurulumu:** [SKILL.md](https://ezanvakti.imsakiyem.com/skills/imsakiyem-api/SKILL.md) dosyasını kullandığınız aracın aşağıdaki proje yoluna yerleştirin. Asistanı yeniden açın.

| Araç | Proje yolu |
| --- | --- |
| Codex ve Gemini CLI | `.agents/skills/imsakiyem-api/SKILL.md` |
| Claude Code | `.claude/skills/imsakiyem-api/SKILL.md` |

**Özel GPT:** Actions bölümünde [dört okuma işlemi içeren şemayı](https://ezanvakti.imsakiyem.com/openapi/actions.json) URL’den içe aktarın. Kimlik doğrulama: None. [Gizlilik politikası](https://ezanvakti.imsakiyem.com/privacy). Çevrimdışı dosya için Actions gerekmez.

**Kendi sunucunuz:** Aynı bilgisayarda çalışan API için taban adresi `http://127.0.0.1:3000` olarak yapılandırabilirsiniz. Telefonda bu adres telefonu gösterir. Yerel ağda yalnızca sizin sağladığınız erişilebilir sunucu adresini kullanın.

## Mobil SDK’lar ve geliştirici portalı

Android ve iOS SDK’ları **API anahtarı, hesap veya kendi sunucunuz olmadan** çalışır. [Geliştirici portalında](https://developer.imsakiyem.com/) kurulum adımlarını inceleyebilir, [canlı örnekte](https://imsakiyem.com/#mobil-sdk) vakitleri görebilirsiniz.

### Android (Kotlin)

[Kurulum](https://developer.imsakiyem.com/sdk#android) · [GitHub](https://github.com/karademirmustafa/imsakiyem-android) · [AAR 1.0.0](https://github.com/karademirmustafa/imsakiyem-android/releases/download/1.0.0/imsakiyem-1.0.0.aar)

Android 8.0 ve üzeri için AAR dosyasını `app/libs` dizinine yerleştirin. Kılavuzdaki Gradle bağımlılıklarını ve internet iznini ekleyin. Aşağıdaki fonksiyon yanıtı JSON metni olarak döndürür.

```kotlin
import com.imsakiyem.sdk.Imsakiyem

private val api = Imsakiyem()

suspend fun today() = api.prayerTimes("9509")
```

### iOS (Swift)

[Kurulum](https://developer.imsakiyem.com/sdk#ios) · [GitHub](https://github.com/karademirmustafa/imsakiyem-ios)

iOS 15 ve üzeri için Xcode’da Swift Package Manager ile `https://github.com/karademirmustafa/imsakiyem-ios.git` paketini ekleyin ve `Imsakiyem` ürününü seçin. Fonksiyon JSON yanıtını `Data` olarak döndürür.

```swift
import Foundation
import Imsakiyem

private let api = Imsakiyem()

func today() async throws -> Data {
    try await api.prayerTimes(district: "9509")
}
```

İki örnek de [Yüksekova’nın bugünkü vakitlerini](https://ezanvakti.imsakiyem.com/api/v2/times?district=9509&period=daily) getirir. Başka bir ilçe için `9509` yerine o ilçenin kimliğini kullanın.

Standart IP kotası geçerlidir. HTTP `429` alırsanız `Retry-After` süresi dolmadan yeniden denemeyin. [Yüksek kota başvurusu](https://developer.imsakiyem.com/) yalnızca kendi sunucusundan istek gönderenler içindir. **Sunucu token’ını mobil uygulamaya gömmeyin.**

## Ticari kullanım ve kaynak gösterme

İmsakiyem API’yi ücretli veya reklam içeren uygulamalarda, web sitelerinde ve diğer ticari projelerde ücretsiz kullanabilirsiniz. **İmsakiyem’i kaynak göstermeniz, logomuzu kullanmanız veya sitemize bağlantı vermeniz gerekmez.**

Bu izin, API’ye istek göndererek hizmeti kullanmanız için geçerlidir. Bu depodaki kaynak kodunu da kopyalıyor veya dağıtıyorsanız MIT lisansındaki telif hakkı ve izin bildirimlerini koruyun.

## Konumdan vakitlere

1. [Yüksekova yakınındaki ilçeleri bulun](https://ezanvakti.imsakiyem.com/api/v2/locations/nearest?lat=37.54627&lon=44.25827&limit=1). İlk sonuçta `district_id` değeri `9509` ve uzaklık `0` km olmalı. Koordinatlar bir ilçe merkezine aittir; idari sınır kontrolü yapılmaz.
2. [İlçe ID'siyle 1 Ocak 2027 vakitlerini alın](https://ezanvakti.imsakiyem.com/api/v2/times?district=9509&date=2027-01-01). Aynı gün için [koordinatla sorgu](https://ezanvakti.imsakiyem.com/api/v2/times?lat=37.54627&lon=44.25827&date=2027-01-01) aynı altı vakti döndürür.
3. Konum seçildikten sonra ID'yi saklayın. [Lefke için Ocak ayını](https://ezanvakti.imsakiyem.com/api/v2/times?district=15153&date=2027-01-01&period=monthly) tek istekle alın. [Gölbaşı](https://ezanvakti.imsakiyem.com/api/v2/times?district=100008&date=2027-01-01) örneğinde ilçe ID'si ile vakitlerin kaynak merkezi farklıdır.

```js
const url = new URL("https://ezanvakti.imsakiyem.com/api/v2/times");
url.search = new URLSearchParams({ district: "9509", date: "2027-01-01" });
const response = await fetch(url);
if (!response.ok) throw new Error(String(response.status));
const { data } = await response.json();
console.log(data.location.label, data.times[0].imsak);
```

Hesaplanamayan vakitlerde `/api/v2/times` ilgili alanı `null` ve `flags` içinde `no_time_computed` döndürür. Saat uydurmayın.

## Hızlı başlangıç: v1
```bash
# Ankara'nın ilçelerini listeleme
curl -X GET "https://ezanvakti.imsakiyem.com/api/locations/districts?stateId=506" \
-H "Accept: application/json"
```
```bash
# Ankara/Polatlı ilçesinin namaz vakitlerini yıllık listeleme(ID:9220)
curl -X GET "https://ezanvakti.imsakiyem.com/api/prayer-times/9220/yearly" \
-H "Accept: application/json"
```
- [İstanbul SultanBeyli Günlük Namaz Vakti](https://ezanvakti.imsakiyem.com/api/prayer-times/9549/daily)
- [Tekirdağ Çorlu Haftalık Namaz Vakti](https://ezanvakti.imsakiyem.com/api/prayer-times/9873/weekly)
- [Ankara Polatlı Aylık Namaz Vakti](https://ezanvakti.imsakiyem.com/api/prayer-times/9220/monthly)
- [Muş Bulanık Yıllık Namaz Vakti](https://ezanvakti.imsakiyem.com/api/prayer-times/9751/yearly)
- [Almanya Hamburg WILHELMSBURG 14 Mart(2026-03-14) ile 06 Haziran(2026-06-06) Namaz Vakitleri](https://ezanvakti.imsakiyem.com/api/prayer-times/10034/range?startDate=2026-03-14&endDate=2026-06-06)


---

## **📋 Güncellemeler**

**31 Aralık 2026:** Canlı API ve yerel JSON ile entegrasyon rehberi, iki kayıtlık örnek dosya, Türkçe ve İngilizce komutlar ve anahtarsız işlem şeması eklendi. Mevcut API adresleri ve kotalar değişmedi.

**17 Aralık 2026:** 2027 Türkiye ve KKTC açık verisi, koordinat ve ilçe bazlı v2 sorguları, çok dilli yanıtlar ve merkez eşleştirmeleri eklendi. v1 adresleri geçerlidir.

**3 Ocak 2026:**
- ✅ 2026 yılı namaz vakitleri verileri eklendi
- 📦 Açık veri seti için [open-data/prayer-times/README.md](open-data/prayer-times/README.md) dosyasına bakabilirsiniz
- 🔧 Veri düzeltmeleri:
  - Yanlış isimlendirilen veriler düzenlenmiştir
  - Yanlış ülke gösterimi "FILISTIN" olarak düzeltilmiştir
  - israil adı ile geçen şehirlerinin isimleri doğru isimlerle veri güncellenmiştir:
    - Ashdod → Isdud
    - Beersheba → Birü's-Seb
    - Haifa → Hefa
    - Nazareth → En-Nasira
    - Netanya → Umm Khalid
    - Rishon LeZion → Uyun Karah
    - Tel Aviv → Yafa

---

## API v2: konum ve vakitler

Dil için `lang=tr|en|ar` veya `Accept-Language` kullanın (varsayılan Türkçe). Yanıt `success`, `data` ve `meta` içerir. Hatalarda `error.code` alanına bakın. İstek kimliği `X-Request-ID` başlığındadır.

| GET | Sonuç |
| --- | --- |
| `/api/v2/locations/countries` | Ülkeler |
| `/api/v2/locations/countries/{id}` | Ülke ve bölge bilgisi |
| `/api/v2/locations/districts?countryId=2&stateId=506&page=1&limit=50` | İlçeler, sayfa başına en çok 500 |
| `/api/v2/locations/districts/100008` | Gölbaşı, Ankara |
| `/api/v2/locations/search?q=yuksekova&country=2` | İlçe ara |
| `/api/v2/locations/nearest?lat=37.54627&lon=44.25827` | En yakın ilçeler |
| `/api/v2/times?district=100008&date=2027-01-01` | İlçe ID'siyle vakitler |
| `/api/v2/times?lat=37.54627&lon=44.25827&period=monthly&date=2027-01-01` | Koordinatla aylık vakitler |
| `/api/v2/times/next?district=9206` | Şu anki ve sıradaki vakit |

Ya `district` ya da birlikte `lat` ve `lon` gönderin. Koordinat sorgusu idari sınır tespiti yapmaz, en yakın ilçeyi arar. `location.match.distance_km` değerini kontrol edin. Varsayılan yarıçap 50 km'dir (`radius_km`: 1-500). Sonraki sorgular için seçilen ilçe ID'sini saklayın.

`times` için `period=daily|weekly|monthly|yearly` ile isteğe bağlı `date=YYYY-MM-DD` veya birlikte `from` ve `to` gönderin (iki uç dahil en fazla 366 gün). Varsayılan tarih ilçenin yerel günüdür. Yalnızca verisi bulunan günler listelenir. Hiç kayıt yoksa HTTP 404 ve `NO_TIMES_FOR_RANGE` döner. Kullanıcıya `location.label` gösterin. Gölbaşı'nın ID'si `100008` olarak kalır, `source.center_district_id` Ankara Merkez'i (`9206`) belirtir.

[2027 Türkiye ve KKTC veri seti](open-data/prayer-times/README.md) 1.023 ilçe ve 373.395 günlük kayıt içerir.

## **API Endpoint'leri**  

### **🌍 Coğrafi Konum Verileri**  

#### **Ülkeler**  
| Endpoint | Method | Açıklama |
|----------|--------|----------|
| `/api/locations/countries` | GET | Tüm ülkeleri listeler |
| `/api/locations/countries/{countryId}` | GET | Ülke detayları |
| `/api/locations/search/countries` | GET | Ülke arama |

**Parametreler:**  
- `countryId` (Path, Zorunlu)  
- `q` (Query, Opsiyonel)

**Örnek Kullanım:**  
```http
GET /api/locations/countries/2 HTTP/1.1
Host: ezanvakti.imsakiyem.com
```

---

#### **Şehirler**  
| Endpoint | Method | Açıklama |
|----------|--------|----------|
| `/api/locations/states` | GET | Ülke ID'sine göre şehirler |
| `/api/locations/states/{stateId}` | GET | Şehir detayları |
| `/api/locations/search/states` | GET | Şehir arama |

**Parametreler:**  
- `countryId` (Query, Zorunlu)  
- `stateId` (Path, Zorunlu)  
- `q` (Query, Opsiyonel)  

---

#### **İlçeler**  
| Endpoint | Method | Açıklama |
|----------|--------|----------|
| `/api/locations/districts` | GET | Şehir ID'sine göre ilçeler |
| `/api/locations/districts/{districtId}` | GET | İlçe detayları |
| `/api/locations/search/districts` | GET | İlçe arama |

**Parametreler:**  
- `stateId` (Query, Zorunlu)  
- `districtId` (Path, Zorunlu)  
- `q` (Query, Opsiyonel)  

---

### **🕋 Namaz Vakitleri**  
```http
GET /api/prayer-times/{districtId}/{period} HTTP/1.1
```

**Parametreler:**  
| Parametre | Tür | Zorunluluk | Açıklama |
|-----------|-----|------------|----------|
| `districtId` | Path | Evet | İlçe ID'si |
| `period` | Path | Evet | `daily`/`weekly`/`monthly`/`yearly`/`range` varsayılan: `monthly` |
| `startDate` | Query | Opsiyonel | `YYYY-MM-DD` |
| `endDate` | Query | Opsiyonel | `YYYY-MM-DD` |
| `page` | Query | Hayır | Varsayılan: 1 |
| `limit` | Query | Hayır | Varsayılan: 100 |

**Örnek İstek:**  
```bash
curl -X GET "https://ezanvakti.imsakiyem.com/api/prayer-times/9147/monthly?startDate=2025-02-15" \
-H "Accept: application/json"
```

---
**Not:** `/api/v2/times` için `monthly` ve `yearly`, `date` ile seçilen takvim ayını veya yılını getirir. Örneğin `date=2027-03-16&period=monthly` mart ayının tamamını kapsar.

## İsteğe bağlı uygulama kotası

[Kota başvurusu](https://developer.imsakiyem.com/) ücretsizdir. Onaydan sonra takip kodunuzla token'ı **bir kez**, başvurudan itibaren 90 gün içinde alın. Teslim alınan token iptal edilene kadar geçerlidir. İptal için yalnızca token kimliğini iletin.

```sh
curl -H "Authorization: Bearer $IMSAKIYEM_TOKEN" "https://ezanvakti.imsakiyem.com/api/v2/times?district=9509"
```

Token'ı yalnızca güvenli sunucunuzda kullanın. URL, kaynak kod, mobil paket veya tarayıcıya eklemeyin. Sunucunuz yoksa anahtarsız erişimi kullanın. `/api/` isteklerinde IP kotası yerine token'ın tüm istemcilerde ortak son 5 dakikalık toplam ve önbellek dışı kotaları uygulanır. İkinci kota birincinin içindedir. Geçersiz veya iptal edilmiş `imsk_` token'ı 401, geçici doğrulama sorunu 503 döndürür.

## **⚠️ Kullanım Sınırlamaları**
- **İstek sınırı:** `ezanvakti.imsakiyem.com` her IP için son 300 saniyeye bakar. Tüm uçlar ortak **3.000 istek** kotasını paylaşır. Genel sınırı geçen istekler Redis'e ulaşmaz. Genel kotadan geçen her deneme sayılır; bunların en fazla **600** tanesi önbellekten karşılanmadan API işlemine devam edebilir. Bu iki kota toplanmaz.
- **Önbellek:** `X-Cache: HIT` ve `COALESCED` yalnızca genel kotayı kullanır. Yanıt önbellekten alınamadığında, Redis devre dışıyken veya birleştirilen istek yeniden işlenirse ikinci kota da uygulanır. İkinci kota dolduğunda önbellekteki yanıtlar genel sınır içinde alınabilir.
- **Başlıklar:** Başarılı yanıtlarda `RateLimit-Remaining` genel kotayı, varsa `X-RateLimit-Miss-Remaining` ikinci kotayı gösterir. HTTP 429 yanıtında `X-RateLimit-Scope` değeri `general` veya `miss` olur. `Retry-After` saniye cinsindendir; bu süreden sonra bir hak açılır, tüm kota sıfırlanmaz. Yıllık yanıtlar için sıkıştırma kullanın ve aynı sonucu cihazda tekrar kullanın.
- **Kendi sunucunuzda:** `RATE_LIMIT_MAX` varsayılanı 100, `RATE_LIMIT_MISS_MAX` belirtilmezse genel sınırla aynıdır. `RATE_LIMIT_WINDOW_MS` varsayılanı 300000'dir. Sayaçlar süreç belleğindedir; birden çok süreç arasında paylaşılmaz.
- Konum listelerini cihazda saklayın, aynı anda yapılan aynı sorguları tek istekte birleştirin. Bir ay için her günü ayrı ayrı sorgulamak yerine `period=monthly` kullanın.
- **Desteklenen Format:** `application/json`  

---


### **Loglama Politikası**  

Sunucu kayıtları IP adresi, URL, sorgu parametreleri ve yanıt süresini içerebilir. Aynı konumu tekrar sorgularken hassas koordinatlar yerine ilçe ID’sini kullanın.

---

## **❌ Hata Yönetimi**  
| HTTP Kodu | Tip | Çözüm Önerisi |
|-----------|-----|----------------|
| 400 | Geçersiz Parametre | Gerekli parametreleri kontrol edin |
| 404 | Kaynak Bulunamadı | ID değerlerini doğrulayın |
| 429 | Limit Aşıldı | `Retry-After` süresini bekleyin |
| 500 | Sunucu Hatası |  |

---

## **API Dokümantasyon Kaynakları**  
  
 [Swagger Dokümanı](https://ezanvakti.imsakiyem.com/api-docs)  
 [Swagger JSON Dokümanı](https://ezanvakti.imsakiyem.com/api-docs/json)  
 [Postman Koleksiyonu](https://raw.githubusercontent.com/karademirmustafa/ezanvakti-imsakiyem-api/refs/heads/main/postman/ezanvakti-imsakiyem.postman_collection.json)  
 [Açık Veri Seti](open-data/prayer-times/README.md) - Türkiye ve KKTC için JSON formatında namaz vakitleri verileri ([GitHub Releases](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases))

## 📝 Lisans

API yazılımı [MIT Lisansı](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/blob/main/LICENSE) ile sunulur. Yazılımı ticari projelerde kullanabilir, değiştirebilir ve dağıtabilirsiniz. Yazılımın tüm kopyalarında veya önemli bölümlerinde telif hakkı ve izin bildirimlerini koruyun.

Bu lisans, Diyanet İşleri Başkanlığı kaynaklı namaz vakti verilerinin kullanım koşullarını değiştirmez.

## **İletişim**  

Hata, öneri, istek ve şikayet ne varsa alttaki iletişim kanallarından iletebilirsiniz.
| Kanal | Detay |
|-------|-------|
| E-posta | [karademirbayburt@gmail.com](mailto:karademirbayburt@gmail.com) |
| LinkedIn | [Mustafa Karademir](https://www.linkedin.com/in/karademirmustafa/) 

---

**Not:** İlçe kimliğini biliyorsanız doğrudan vakit sorgulayın. `/api/v2/times` yanıtında `data.times[0].imsak`, yıllık JSON dosyasındaki ilgili kayıtta ise `row.times.imsak` okunur. Tarih sorgularında `YYYY-MM-DD` kullanın.






## v2 kısayolları

Yukarıdaki v2 konum ve vakit uçlarından ayrı olan bu kısayollar, daha basit ve keşfedilebilir (RESTful) uçlar ile **çok dilli yanıt** (`?lang=tr|en|ar`, varsayılan `tr`) sunar. Yanıt alanları sadeleştirilmiş camelCase formatındadır ve namaz vakti yanıtlarında konum bilgisi tek seferde döner.

**Konum**
| Endpoint | Açıklama |
|----------|----------|
| `GET /api/v2/countries` | Tüm ülkeler |
| `GET /api/v2/countries/{countryId}` | Ülke detayı |
| `GET /api/v2/countries/{countryId}/states` | Ülkenin şehirleri |
| `GET /api/v2/states/{stateId}` | Şehir detayı |
| `GET /api/v2/states/{stateId}/districts` | Şehrin ilçeleri |
| `GET /api/v2/districts/{districtId}` | İlçe detayı (şehir + ülke ile) |
| `GET /api/v2/search?type=&q=` | Konum arama (`type`: countries/states/districts) |

**Namaz Vakitleri**
| Endpoint | Açıklama |
|----------|----------|
| `GET /api/v2/districts/{districtId}/prayer-times/today` | Bugün |
| `GET /api/v2/districts/{districtId}/prayer-times/week` | Bugünden itibaren 7 gün |
| `GET /api/v2/districts/{districtId}/prayer-times/month` | Bu ay |
| `GET /api/v2/districts/{districtId}/prayer-times/year` | Bu yıl |
| `GET /api/v2/districts/{districtId}/prayer-times?from=&to=&page=&limit=` | Tarih aralığı |

**Örnek:**
```bash
curl -X GET "https://ezanvakti.imsakiyem.com/api/v2/districts/9220/prayer-times/today?lang=en" \
-H "Accept: application/json"
```

---

## **🗺️ Yol Haritası**
- [x] **Çok Dilli Response** — `lang=tr/en/ar` desteği ve sadeleştirilmiş alan adları *(v2 ile geldi)*
- [x] **Coğrafi koordinat desteği**: enlem ve boylamla ilçe ve namaz vakti sorgulama
- [ ] **Ramazan ve özel vakitler entegrasyonu**
- [ ] **Güneş, ay ve kıble verileri**
- [ ] **Websocket üzerinden gerçek zamanlı bildirimler**
- [x] **[Mobil SDK’lar (Android/iOS)](https://developer.imsakiyem.com/sdk)**
- [ ] **Hesaplama yöntemlerine göre namaz vakitleri verisi**

