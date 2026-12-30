# **Türkiye ve KKTC Namaz Vakitleri Açık Veri Seti**
---
*v1.1.0 | Belge güncellemesi: 31 Aralık 2026*

**2027 namaz vakitleri (Türkiye ve KKTC):** 373.395 kaydın `updated_at` alanına göre veritabanındaki son güncelleme **25 Ekim 2026 saat 20:39:28**. JSON dosyası **17 Aralık 2026 saat 18:55:47** tarihinde oluşturuldu. Saatler Türkiye saatidir (UTC+3). Bunlar Diyanet'in yayım tarihini değil, kendi kayıt ve dışa aktarım tarihlerimizi gösterir.

**Language / Dil:** [🇹🇷 Türkçe](README.md) | [🇬🇧 English](README.en.md)
---

2027 dosyası **1.023 ilçeyi** (Türkiye 1.003, KKTC 20) kapsar. Her ilçe için 365 gün, toplam **373.395 kayıt** vardır. 2026 sürümünde 880 ilçe vardı. Eski yıllarda ilgili yılın dosyasındaki ilçe ID'lerini esas alın.

Türkiye'de 134 ilçenin vakitleri bağlı oldukları merkezle aynıdır. Örneğin Gölbaşı kendi `100008` ID'sini korur. İlçedeki `copied_from` ve günlük kayıttaki `meta.copied_from` Ankara Merkez'i (`9206`) gösterir. Kullanıcıya kaynak merkezin değil, seçilen ilçenin adını gösterin. Varsa `display_name` alanını kullanın (ör. `ANKARA MERKEZ`). Tarih yerel takvim gününü temsil eder. UTC saatini dönüştürerek günü kaydırmayın.

2027 dosyası: [prayer-times.2027.json](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.1.0/prayer-times.2027.json) (205.539.663 bayt).

SHA-256: `a3a127154916fa2c86dc4264d29e3ab2f2b8beb65f3b5a1f3f2e36235ee16f02`

**Çevrimdışı başlangıç:** Yıllık dosyayı indirmeden önce [iki kayıtlık örneği](https://ezanvakti.imsakiyem.com/samples/prayer-times.2027.json) deneyin. [Entegrasyon rehberiyle](https://ezanvakti.imsakiyem.com/skills/imsakiyem-api/SKILL.md) birlikte şu isteği kullanabilirsiniz:

> Yalnızca yerel dosyayı kullan. data dizisini district_id ve date alanının ilk 10 karakterine göre indeksle. 9509 için 2027-01-01 gününün times alanını getir. Dosyayı gönderme veya API çağrısı yapma.

## 📁 Dosya Yapısı

```
prayer-times/tr-kktc/
├── prayer-times.2025.json         # 2025 yılı TR-KKTC tüm namaz vakitleri (GitHub Releases'den indirin)
├── prayer-times.2026.json         # 2026 yılı TR-KKTC tüm namaz vakitleri (GitHub Releases'den indirin)
├── prayer-times.2027.json         # 2027 TR-KKTC (GitHub Releases)
├── prayer-times.districts.json    # District (İlçe) listesi
├── prayer-times.states.json       # State (İl) listesi
└── prayer-times.countries.json    # Country (Ülke) listesi
```

**📦 Büyük JSON Dosyalarını İndirme:**
- Dosya boyutu GitHub limitini aştığı için büyük JSON dosyaları GitHub Releases'de yayınlanmaktadır
- [v1.0.0 Release](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/tag/v1.0.0) sayfasından `prayer-times.2025.json` ve `prayer-times.2026.json` dosyalarını indirebilirsiniz
- Küçük referans dosyaları (districts, states, countries) doğrudan repository'de mevcuttur

## 📊 Veri Formatları

### 1️⃣ Yıllık Namaz Vakitleri (prayer-times.2027.json)

```json
{
  "meta": {
    "year": 2027,
    "country": "TR-KKTC",
    "total_districts": 1023,
    "total_records": 373395,
    "generated_at": "2026-12-17T15:55:47.456Z"
  },
  "data": [
    {
      "district_id": "17914",
      "date": "2027-01-01T00:00:00.000Z",
      "hijri_date": {
        "day": 23,
        "month": 7,
        "month_name": "Recep",
        "month_name_en": "Rajab",
        "year": 1448,
        "full_date": "23 Recep 1448"
      },
      "times": {
        "imsak": "05:27",
        "gunes": "06:51",
        "ogle": "11:58",
        "ikindi": "14:35",
        "aksam": "16:56",
        "yatsi": "18:15"
      },
      "meta": {
        "source": "Diyanet İşleri Başkanlığı"
      }
    }
  ]
}
```

### 2️⃣ District (İlçe) Listesi (prayer-times.districts.json)

```json
[
  {
    "_id": "17914",
    "name": "BAF",
    "name_en": "PAPHOS",
    "url": "/tr-TR/17914/baf-icin-namaz-vakti",
    "state_id": "751",
    "country_id": "1",
    "createdAt": { "$date": "2025-03-14T01:01:06.362Z" },
    "updatedAt": { "$date": "2025-03-14T01:01:06.362Z" },
    "updated_at": { "$date": "2026-01-03T10:49:30.681Z" }
  }
]
```

### 3️⃣ State (İl) Listesi (prayer-times.states.json)

```json
[
  {
    "_id": "751",
    "name": "KUZEY KIBRIS",
    "name_en": "KUZEY KIBRIS",
    "country_id": "1",
    "createdAt": { "$date": "2025-03-14T01:01:05.871Z" },
    "updatedAt": { "$date": "2025-03-14T01:01:05.871Z" },
    "updated_at": { "$date": "2026-01-03T10:49:30.576Z" }
  }
]
```

### 4️⃣ Country (Ülke) Listesi (prayer-times.countries.json)

```json
[
  {
    "_id": "1",
    "name": "KUZEY KIBRIS",
    "name_en": "KUZEY KIBRIS"
  },
  {
    "_id": "2",
    "name": "TÜRKİYE",
    "name_en": "TÜRKİYE"
  }
]
```

## 💻 Kullanım Örnekleri

### JavaScript/TypeScript

```javascript
// Tüm referans dosyalarını yükle
const districts = require('./prayer-times.districts.json');
const states = require('./prayer-times.states.json');
const countries = require('./prayer-times.countries.json');
const prayerTimes2027 = require('./prayer-times.2027.json');

// İlçe bilgisini bul
const district = districts.find(d => d._id === '17914');
console.log(district.name); // "BAF"

// İl bilgisini bul
const state = states.find(s => s._id === district.state_id);
console.log(state.name); // "KUZEY KIBRIS"

// Ülke bilgisini bul
const country = countries.find(c => c._id === district.country_id);
console.log(country.name); // "KUZEY KIBRIS"

const selectedDate = '2027-01-01';
const selectedPrayer = prayerTimes2027.data.find(
  p => p.district_id === '17914' && p.date.startsWith(selectedDate)
);
console.log(selectedPrayer.times);
// { imsak: "05:27", gunes: "06:51", ogle: "11:58", ... }
```

### Python

```python
import json

# Referans dosyalarını yükle
with open('prayer-times.districts.json', 'r', encoding='utf-8') as f:
    districts = json.load(f)

with open('prayer-times.states.json', 'r', encoding='utf-8') as f:
    states = json.load(f)

with open('prayer-times.countries.json', 'r', encoding='utf-8') as f:
    countries = json.load(f)

with open('prayer-times.2027.json', 'r', encoding='utf-8') as f:
    prayer_times = json.load(f)

# İlçe bilgisi
district = next(d for d in districts if d['_id'] == '17914')
print(f"İlçe: {district['name']}")

# İl bilgisi
state = next(s for s in states if s['_id'] == district['state_id'])
print(f"İl: {state['name']}")

# Ülke bilgisi
country = next(c for c in countries if c['_id'] == district['country_id'])
print(f"Ülke: {country['name']}")

selected_date = '2027-01-01'
selected_prayer = next(
    p for p in prayer_times['data']
    if p['district_id'] == '17914' and p['date'].startswith(selected_date)
)
print(selected_prayer['times'])

# İlişkili veri sorgulama örnekleri
# İstanbul'daki tüm ilçeleri bul (İstanbul state_id: 539)
istanbul_state_id = '539'
istanbul_districts = [d for d in districts if d['state_id'] == istanbul_state_id]
print(f"İstanbul'da {len(istanbul_districts)} ilçe var")

# Türkiye'deki tüm illeri bul (Türkiye country_id: 2)
turkey_country_id = '2'
turkey_states = [s for s in states if s['country_id'] == turkey_country_id]
print(f"Türkiye'de {len(turkey_states)} il var")
```

### İlişkili Veri Sorgulama

```javascript
// İstanbul'daki tüm ilçeleri bul (İstanbul state_id: 539)
const istanbulStateId = '539';
const istanbulDistricts = districts.filter(d => d.state_id === istanbulStateId);

console.log(`İstanbul'da ${istanbulDistricts.length} ilçe var`);

// Türkiye'deki tüm illeri bul (Türkiye country_id: 2)
const turkeyCountryId = '2';
const turkeyStates = states.filter(s => s.country_id === turkeyCountryId);

console.log(`Türkiye'de ${turkeyStates.length} il var`);

// Belirli bir ilçenin hiyerarşik bilgilerini bul
const districtId = '17914';
const district = districts.find(d => d._id === districtId);
const state = states.find(s => s._id === district.state_id);
const country = countries.find(c => c._id === district.country_id);

console.log(`${country.name} > ${state.name} > ${district.name}`);
```

## 🔗 İlişkiler

```
Country (Ülke)
    ↓ country_id
State (İl)
    ↓ state_id
District (İlçe)
    ↓ district_id
Prayer Times (Namaz Vakitleri)
```

## 📈 İstatistikler

- **Toplam Ülke:** 2
- **Toplam İl:** 82
- **Toplam İlçe:** 1.023
- **Yıllar:** 2025, 2026, 2027
- **Veri Kaynağı:** Diyanet İşleri Başkanlığı
- **2027 vakitlerinin son güncellemesi:** 25 Ekim 2026


## **İletişim**

Hata, öneri, istek ve şikayet ne varsa alttaki iletişim kanallarından iletebilirsiniz.
| Kanal | Detay |
|-------|-------|
| E-posta | [karademirbayburt@gmail.com](mailto:karademirbayburt@gmail.com) |
| LinkedIn | [Mustafa Karademir](https://www.linkedin.com/in/karademirmustafa/) |

**Farklı Ülke Verileri İçin:**
Diğer ülkelerin namaz vakitleri verilerine ihtiyacınız varsa, yukarıdaki iletişim kanallarından bizimle iletişime geçebilirsiniz. Açık veri koleksiyonuna yeni ülke veri setleri eklenmesi konusunda görüşebiliriz.

---

**Not:** Dosyada `data[].times`, API’de `data.times[]` kullanılır. Örnekler dosyaları belleğe yükler. Büyük dosyalarda JSON dizisini akış halinde okuyup ilçe ve yerel tarihe göre bir kez indeksleyin.
