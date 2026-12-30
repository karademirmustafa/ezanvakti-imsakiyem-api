# **Türkiye and KKTC Prayer Times Open Data Set**
---
*v1.1.0 | Documentation updated: December 31, 2026*

**2027 prayer times (Türkiye and Northern Cyprus):** last database update on October 25, 2026 at 20:39:28 (UTC+3), based on `updated_at` across all 373,395 records. JSON exported on December 17, 2026 at 18:55:47 (UTC+3). These dates describe our database and export, not the date of publication by Diyanet.

**Language / Dil:** [🇹🇷 Türkçe](README.md) | [🇬🇧 English](README.en.md)
---

The 2027 file covers **1,023 districts** (1,003 in Türkiye and 20 in Northern Cyprus). Each district has 365 dates, for **373,395 records**. The 2026 release covered 880 districts. Use the IDs present in the annual file when working with older data.

For 134 Turkish districts, the timetable is shared with a city center. For example, Gölbaşı retains its own ID (`100008`). The district's `copied_from` and each row's `meta.copied_from` identify Ankara Merkez (`9206`). Display the district's own name, not the source name. Use `display_name` when present (e.g. `ANKARA MERKEZ`). The date string represents a local calendar day. Do not convert midnight UTC to a different date.

2027 file: [prayer-times.2027.json](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.1.0/prayer-times.2027.json) (205,539,663 bytes).

SHA-256: `a3a127154916fa2c86dc4264d29e3ab2f2b8beb65f3b5a1f3f2e36235ee16f02`

**Offline quick start:** Try the [two-row sample](https://ezanvakti.imsakiyem.com/samples/prayer-times.2027.json) before downloading the annual file. Use the [integration skill](https://ezanvakti.imsakiyem.com/skills/imsakiyem-api/SKILL.md) with this prompt:

> Use only the local file. Index the data array by district_id and the first ten characters of date. Return times for 9509 on 2027-01-01. Do not send the file or call an API.

## 📁 File Structure

```
prayer-times/tr-kktc/
├── prayer-times.2025.json         # 2025 TR-KKTC all prayer times (download from GitHub Releases)
├── prayer-times.2026.json         # 2026 TR-KKTC all prayer times (download from GitHub Releases)
├── prayer-times.2027.json         # 2027 TR-KKTC (GitHub Releases)
├── prayer-times.districts.json    # District list
├── prayer-times.states.json       # State list
└── prayer-times.countries.json    # Country list
```

**📦 Download Large JSON Files:**
- Due to GitHub file size limits, large JSON files are published on GitHub Releases
- Download `prayer-times.2025.json` and `prayer-times.2026.json` from [v1.0.0 Release](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/tag/v1.0.0)
- Small reference files (districts, states, countries) are available directly in the repository

## 📊 Data Formats

### 1️⃣ Yearly Prayer Times (prayer-times.2027.json)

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

### 2️⃣ District List (prayer-times.districts.json)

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

### 3️⃣ State List (prayer-times.states.json)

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

### 4️⃣ Country List (prayer-times.countries.json)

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

## 💻 Usage Examples

### JavaScript/TypeScript

```javascript
// Load all reference files
const districts = require('./prayer-times.districts.json');
const states = require('./prayer-times.states.json');
const countries = require('./prayer-times.countries.json');
const prayerTimes2027 = require('./prayer-times.2027.json');

// Find district information
const district = districts.find(d => d._id === '17914');
console.log(district.name); // "BAF"

// Find state information
const state = states.find(s => s._id === district.state_id);
console.log(state.name); // "KUZEY KIBRIS"

// Find country information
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

# Load reference files
with open('prayer-times.districts.json', 'r', encoding='utf-8') as f:
    districts = json.load(f)

with open('prayer-times.states.json', 'r', encoding='utf-8') as f:
    states = json.load(f)

with open('prayer-times.countries.json', 'r', encoding='utf-8') as f:
    countries = json.load(f)

with open('prayer-times.2027.json', 'r', encoding='utf-8') as f:
    prayer_times = json.load(f)

# District information
district = next(d for d in districts if d['_id'] == '17914')
print(f"District: {district['name']}")

# State information
state = next(s for s in states if s['_id'] == district['state_id'])
print(f"State: {state['name']}")

# Country information
country = next(c for c in countries if c['_id'] == district['country_id'])
print(f"Country: {country['name']}")

selected_date = '2027-01-01'
selected_prayer = next(
    p for p in prayer_times['data']
    if p['district_id'] == '17914' and p['date'].startswith(selected_date)
)
print(selected_prayer['times'])

# Related data query examples
# Find all districts in Istanbul (Istanbul state_id: 539)
istanbul_state_id = '539'
istanbul_districts = [d for d in districts if d['state_id'] == istanbul_state_id]
print(f"Istanbul has {len(istanbul_districts)} districts")

# Find all states in Turkey (Turkey country_id: 2)
turkey_country_id = '2'
turkey_states = [s for s in states if s['country_id'] == turkey_country_id]
print(f"Turkey has {len(turkey_states)} states")
```

### Related Data Queries

```javascript
// Find all districts in Istanbul (Istanbul state_id: 539)
const istanbulStateId = '539';
const istanbulDistricts = districts.filter(d => d.state_id === istanbulStateId);

console.log(`Istanbul has ${istanbulDistricts.length} districts`);

// Find all states in Turkey (Turkey country_id: 2)
const turkeyCountryId = '2';
const turkeyStates = states.filter(s => s.country_id === turkeyCountryId);

console.log(`Turkey has ${turkeyStates.length} states`);

// Find hierarchical information for a specific district
const districtId = '17914';
const district = districts.find(d => d._id === districtId);
const state = states.find(s => s._id === district.state_id);
const country = countries.find(c => c._id === district.country_id);

console.log(`${country.name} > ${state.name} > ${district.name}`);
```

## 🔗 Relationships

```
Country
    ↓ country_id
State
    ↓ state_id
District
    ↓ district_id
Prayer Times
```

## 📈 Statistics

- **Total Countries:** 2
- **Total States:** 82
- **Total Districts:** 1,023
- **Years:** 2025, 2026, 2027
- **Data Source:** Presidency of Religious Affairs of Turkey
- **Last 2027 prayer time update:** October 25, 2026

## **Contact**

You can contact us through the following channels for errors, suggestions, requests, and complaints.
| Channel | Details |
|---------|---------|
| Email | [karademirbayburt@gmail.com](mailto:karademirbayburt@gmail.com) |
| LinkedIn | [Mustafa Karademir](https://www.linkedin.com/in/karademirmustafa/) |

**For Other Country Data Requests:**
If you need prayer times data for other countries, please contact us through the channels above. We can discuss adding new country data sets to the open data collection.

---

**Note:** The export uses `data[].times`, not the API’s `data.times[]`. The examples load files into memory. For large datasets, stream the JSON array and index it once by district and local date.

