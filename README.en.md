# İmsakiyem Prayer Times API
---
*v1.1.0 | Documentation updated: December 31, 2026*

Find daily, weekly, monthly and yearly Diyanet prayer times by district or coordinates. The API is free and requires no key. [Annual JSON exports for Türkiye and Northern Cyprus](open-data/prayer-times/README.en.md) are available for offline use.

[Privacy policy](https://ezanvakti.imsakiyem.com/privacy/en) · [Gizlilik politikası](https://ezanvakti.imsakiyem.com/privacy)

[Swagger UI](https://ezanvakti.imsakiyem.com/api-docs/) · [OpenAPI JSON](https://ezanvakti.imsakiyem.com/api-docs/json) · [2025 JSON](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.0.0/prayer-times.2025.json) · [2026 JSON](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.0.0/prayer-times.2026.json) · [2027 JSON](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases/download/v1.1.0/prayer-times.2027.json)

**2027 prayer times (Türkiye and Northern Cyprus):** last database update on October 25, 2026 at 20:39:28 (UTC+3), based on `updated_at` across all 373,395 records. JSON exported on December 17, 2026 at 18:55:47 (UTC+3). These dates describe our database and export, not the date of publication by Diyanet.

**Language / Dil:** [🇹🇷 Türkçe](README.md) | [🇬🇧 English](README.en.md)
---

## Quick start with a coding assistant

[SKILL.md](https://ezanvakti.imsakiyem.com/skills/imsakiyem-api/SKILL.md) · [llms.txt](https://ezanvakti.imsakiyem.com/llms.txt) · [Full text](https://ezanvakti.imsakiyem.com/llms-full.txt) · [Sample JSON](https://ezanvakti.imsakiyem.com/samples/prayer-times.2027.json)

**Public API:** Use this prompt with ChatGPT, Claude or Gemini. Attach SKILL.md if the assistant cannot read links.

> Use https://ezanvakti.imsakiyem.com/llms.txt to add district search and daily prayer times to my existing app without an API key. Test Yüksekova on 2027-01-01. Show local times for the district and handle missing values and HTTP 429.

**Offline JSON:** With a coding assistant that can access the downloaded annual file or the two-row sample:

> Read the local prayer-times.2027.json without network access. In the data array, find district_id "9509" on 2027-01-01 and display all six fields in times. Keep the local date as written. Stream large files. Expect imsak to be 05:44.

**Project installation:** Place [SKILL.md](https://ezanvakti.imsakiyem.com/skills/imsakiyem-api/SKILL.md) in the project location for your tool, then restart the assistant.

| Tool | Project path |
| --- | --- |
| Codex and Gemini CLI | `.agents/skills/imsakiyem-api/SKILL.md` |
| Claude Code | `.claude/skills/imsakiyem-api/SKILL.md` |

**Custom GPT:** In Actions, import the [four read-only operations](https://ezanvakti.imsakiyem.com/openapi/actions.json) by URL. Authentication: None. [Privacy policy](https://ezanvakti.imsakiyem.com/privacy/en). Offline file access does not require Actions.

**Self-hosting:** Set the base URL to `http://127.0.0.1:3000` if the API runs on the same machine. On a phone this points to the phone. For a LAN deployment, use your own reachable host.

## Mobile SDKs and developer portal

The Android and iOS SDKs work **without an API key, an account, or your own backend**. Visit the [developer portal](https://developer.imsakiyem.com/) for setup instructions or try the [live demo](https://imsakiyem.com/#mobil-sdk).

### Android (Kotlin)

[Setup](https://developer.imsakiyem.com/sdk#android) · [GitHub](https://github.com/karademirmustafa/imsakiyem-android) · [AAR 1.0.0](https://github.com/karademirmustafa/imsakiyem-android/releases/download/1.0.0/imsakiyem-1.0.0.aar)

For Android 8.0 or later, place the AAR in `app/libs`. Add the Gradle dependencies and internet permission listed in the guide. The function returns the response as a JSON string.

```kotlin
import com.imsakiyem.sdk.Imsakiyem

private val api = Imsakiyem()

suspend fun today() = api.prayerTimes("9509")
```

### iOS (Swift)

[Setup](https://developer.imsakiyem.com/sdk#ios) · [GitHub](https://github.com/karademirmustafa/imsakiyem-ios)

For iOS 15 or later, add `https://github.com/karademirmustafa/imsakiyem-ios.git` via Swift Package Manager in Xcode and select the `Imsakiyem` product. The function returns the JSON response as `Data`.

```swift
import Foundation
import Imsakiyem

private let api = Imsakiyem()

func today() async throws -> Data {
    try await api.prayerTimes(district: "9509")
}
```

Both examples fetch [today’s prayer times for Yüksekova](https://ezanvakti.imsakiyem.com/api/v2/times?district=9509&period=daily). Replace `9509` with another district ID to change the location.

Standard per-IP limits apply. On HTTP `429`, wait for the interval in `Retry-After` before retrying. [Higher quotas](https://developer.imsakiyem.com/) are only for requests from your own backend. **Never embed a server token in a mobile app.**

## Commercial use and attribution

You may use the İmsakiyem API free of charge in paid or ad-supported apps, websites, and other commercial projects. **You do not need to credit İmsakiyem, display our logo, or link to our website.**

This permission applies to calling the hosted API. If you also copy or distribute source code from this repository, retain the copyright and permission notices in the MIT License.

## **Quick Start**
```bash
# List districts of Ankara
curl -X GET "https://ezanvakti.imsakiyem.com/api/locations/districts?stateId=506" \
-H "Accept: application/json"
```
```bash
# List yearly prayer times for Ankara/Polatlı district (ID:9220)
curl -X GET "https://ezanvakti.imsakiyem.com/api/prayer-times/9220/yearly" \
-H "Accept: application/json"
```
- [Istanbul SultanBeyli Daily Prayer Times](https://ezanvakti.imsakiyem.com/api/prayer-times/9549/daily)
- [Tekirdağ Çorlu Weekly Prayer Times](https://ezanvakti.imsakiyem.com/api/prayer-times/9873/weekly)
- [Ankara Polatlı Monthly Prayer Times](https://ezanvakti.imsakiyem.com/api/prayer-times/9220/monthly)
- [Muş Bulanık Yearly Prayer Times](https://ezanvakti.imsakiyem.com/api/prayer-times/9751/yearly)
- [Germany Hamburg WILHELMSBURG Prayer Times from March 14 (2026-03-14) to June 6 (2026-06-06)](https://ezanvakti.imsakiyem.com/api/prayer-times/10034/range?startDate=2026-03-14&endDate=2026-06-06)


---

## **📋 Updates**

**December 31, 2026:** Added a public API and offline JSON integration guide, a two-row fixture, Turkish and English prompts, and a keyless actions schema. Existing API routes and quotas are unchanged.

**December 17, 2026:** Added 2027 Türkiye and Northern Cyprus data, v2 coordinate and district lookup, localized responses and city-center mappings. Existing v1 routes remain available.

**January 3, 2026:**
- ✅ 2026 prayer times data added
- 📦 For open data set, see [open-data/prayer-times/README.md](open-data/prayer-times/README.md)
- 🔧 Data corrections:
  - Incorrectly named data has been corrected
  - Incorrect country display has been fixed to "FILISTIN" (Palestine)
  - Cities that were incorrectly named with "israel" have been updated to correct names:
    - Ashdod → Isdud
    - Beersheba → Birü's-Seb
    - Haifa → Hefa
    - Nazareth → En-Nasira
    - Netanya → Umm Khalid
    - Rishon LeZion → Uyun Karah
    - Tel Aviv → Yafa

---

## API v2: locations and times

Use `lang=tr|en|ar` or `Accept-Language` (default: Turkish). The response includes `success`, `data` and `meta`. For errors, read `error.code`. The request ID is in the `X-Request-ID` header.

| GET | Result |
| --- | --- |
| `/api/v2/locations/countries` | Countries |
| `/api/v2/locations/countries/{id}` | Country and regions |
| `/api/v2/locations/districts?countryId=2&stateId=506&page=1&limit=50` | Districts, up to 500 per page |
| `/api/v2/locations/districts/100008` | Gölbaşı, Ankara |
| `/api/v2/locations/search?q=yuksekova&country=2` | District search |
| `/api/v2/locations/nearest?lat=37.54627&lon=44.25827` | Nearest districts |
| `/api/v2/times?district=100008&date=2027-01-01` | Times by district ID |
| `/api/v2/times?lat=37.54627&lon=44.25827&period=monthly&date=2027-01-01` | Monthly times by coordinates |
| `/api/v2/times/next?district=9206` | Current and next prayer |

Use either `district` or both `lat` and `lon`. Coordinates select a nearby district, not an exact administrative boundary. Check `location.match.distance_km`. The default search radius is 50 km (`radius_km`: 1 to 500). Store the selected district ID for later requests.

For `times`, choose `period=daily|weekly|monthly|yearly` with an optional `date=YYYY-MM-DD`, or specify both `from` and `to` (inclusive, at most 366 days). The default is the district's local day. The response lists available dates only. No records: HTTP 404, `NO_TIMES_FOR_RANGE`. Use `location.label` for display. Gölbaşı retains ID `100008` while `source.center_district_id` points to Ankara Merkez (`9206`).

The [2027 Türkiye and KKTC dataset](open-data/prayer-times/README.en.md) covers 1,023 districts and 373,395 daily records.

## **API Endpoints**  

### **🌍 Geographic Location Data**  

#### **Countries**  
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/locations/countries` | GET | Lists all countries |
| `/api/locations/countries/{countryId}` | GET | Country details |
| `/api/locations/search/countries` | GET | Search countries |

**Parameters:**  
- `countryId` (Path, Required)  
- `q` (Query, Optional)

**Example Usage:**  
```http
GET /api/locations/countries/2 HTTP/1.1
Host: ezanvakti.imsakiyem.com
```

---

#### **States**  
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/locations/states` | GET | States by country ID |
| `/api/locations/states/{stateId}` | GET | State details |
| `/api/locations/search/states` | GET | Search states |

**Parameters:**  
- `countryId` (Query, Required)  
- `stateId` (Path, Required)  
- `q` (Query, Optional)  

---

#### **Districts**  
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/locations/districts` | GET | Districts by state ID |
| `/api/locations/districts/{districtId}` | GET | District details |
| `/api/locations/search/districts` | GET | Search districts |

**Parameters:**  
- `stateId` (Query, Required)  
- `districtId` (Path, Required)  
- `q` (Query, Optional)  

---

### **🕋 Prayer Times**  
```http
GET /api/prayer-times/{districtId}/{period} HTTP/1.1
```

**Parameters:**  
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `districtId` | Path | Yes | District ID |
| `period` | Path | Yes | `daily`/`weekly`/`monthly`/`yearly`/`range` default: `monthly` |
| `startDate` | Query | Optional | `YYYY-MM-DD` |
| `endDate` | Query | Optional | `YYYY-MM-DD` |
| `page` | Query | No | Default: 1 |
| `limit` | Query | No | Default: 100 |

**Example Request:**  
```bash
curl -X GET "https://ezanvakti.imsakiyem.com/api/prayer-times/9147/monthly?startDate=2025-02-15" \
-H "Accept: application/json"
```

---
**Note:** On `/api/v2/times`, `monthly` and `yearly` select the calendar month or year containing `date`. For example, `date=2027-03-16&period=monthly` covers all of March.


## Optional application quota

[Apply for a quota](https://developer.imsakiyem.com/) for free. Once approved, use your tracking code to retrieve your token **once**, within 90 days of applying. A claimed token remains valid until revoked. Send only the token ID when requesting revocation.

```sh
curl -H "Authorization: Bearer $IMSAKIYEM_TOKEN" "https://ezanvakti.imsakiyem.com/api/v2/times?district=9509"
```

Use a trusted backend. Never put the token in URLs, source code, mobile packages or browser scripts. Without a backend, use anonymous access. For `/api/` requests, all clients sharing a token share its rolling five-minute total and uncached quotas instead of IP quotas. Uncached requests also count towards the total. Invalid or revoked `imsk_` tokens return 401; temporary verification failures return 503.

## **⚠️ Usage Limitations**
- **Rate limits:** On `ezanvakti.imsakiyem.com`, all endpoints share a **3,000 request** allowance per IP in the preceding 300 seconds. The general limit is checked before Redis. Each attempt admitted by that check counts, and at most **600** of those requests can proceed to API processing without a cached response. These allowances are not additive.
- **Cache:** `X-Cache: HIT` and `COALESCED` use only the general allowance. Requests that cannot be served from cache, including Redis outages or a failed coalesced request that requires processing, also use the second allowance. Cached responses remain available up to the general limit when the second allowance is exhausted.
- **Headers:** On success, `RateLimit-Remaining` shows the general allowance and `X-RateLimit-Miss-Remaining`, when present, shows the second allowance. On HTTP 429, `X-RateLimit-Scope` identifies the exhausted limit (`general` or `miss`). Wait the seconds specified by `Retry-After` for a slot to open, not a full quota reset. Use compression and reuse annual results locally.
- **Self-hosting:** `RATE_LIMIT_MAX` defaults to 100. If omitted, `RATE_LIMIT_MISS_MAX` follows the general limit. `RATE_LIMIT_WINDOW_MS` defaults to 300000. Counters are held in process memory and not shared across processes.
- Cache location lists on the device and combine identical concurrent requests. Use `period=monthly` instead of sending a request for each day of a month.
- **Supported Format:** `application/json`  

---

### **Logging Policy**  

Server logs may include IP addresses, URLs, query parameters and timing. Prefer district IDs over repeatedly sending precise coordinates.

---

## **❌ Error Handling**  
| HTTP Code | Type | Solution Suggestion |
|-----------|------|---------------------|
| 400 | Invalid Parameter | Check required parameters |
| 404 | Resource Not Found | Verify ID values |
| 429 | Limit Exceeded | Wait for the interval in `Retry-After` |
| 500 | Server Error |  |

---

## **API Documentation Resources**  

 [Swagger Documentation](https://ezanvakti.imsakiyem.com/api-docs)  
 [Swagger JSON Documentation](https://ezanvakti.imsakiyem.com/api-docs/json)  
 [Postman Collection](https://raw.githubusercontent.com/karademirmustafa/ezanvakti-imsakiyem-api/refs/heads/main/postman/ezanvakti-imsakiyem.postman_collection.json)  
 [Open Data Set](open-data/prayer-times/README.en.md) - JSON format prayer times data for Türkiye and KKTC ([GitHub Releases](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/releases))

## 📝 License

The API software is available under the [MIT License](https://github.com/karademirmustafa/ezanvakti-imsakiyem-api/blob/main/LICENSE). You may use, modify, and distribute it, including in commercial projects. Keep the copyright and permission notices in all copies or substantial portions of the software.

This license does not change the terms of use for prayer time data from the Turkish Presidency of Religious Affairs (Diyanet).

## **Contact**  

You can contact us through the following channels for errors, suggestions, requests, and complaints.
| Channel | Details |
|---------|---------|
| Email | [karademirbayburt@gmail.com](mailto:karademirbayburt@gmail.com) |
| LinkedIn | [Mustafa Karademir](https://www.linkedin.com/in/karademirmustafa/) 

---

**Note:** With a known district ID, fetch prayer times directly. Read `data.times[0].imsak` from `/api/v2/times` and `row.times.imsak` from the matching annual JSON record. Use `YYYY-MM-DD` in requests.





## From coordinates to prayer times

1. [Find the nearest district](https://ezanvakti.imsakiyem.com/api/v2/locations/nearest?lat=37.54627&lon=44.25827&limit=1). Expect Yüksekova, ID `9509`, at 0 km. Nearest means closest center, not containment within district boundaries.
2. [Query January 1 by ID](https://ezanvakti.imsakiyem.com/api/v2/times?district=9509&date=2027-01-01) or [by coordinates](https://ezanvakti.imsakiyem.com/api/v2/times?lat=37.54627&lon=44.25827&date=2027-01-01). Compare all six times.
3. Store the selected ID. Fetch [January in Lefke](https://ezanvakti.imsakiyem.com/api/v2/times?district=15153&date=2027-01-01&period=monthly) in one request. For [Gölbaşı](https://ezanvakti.imsakiyem.com/api/v2/times?district=100008&date=2027-01-01), display the selected district, not the center that supplies its timetable.

When a time cannot be computed, `/api/v2/times` returns `null` and includes `no_time_computed` in `flags`.

## v2 shortcuts

Additional hierarchy and prayer-time shortcuts such as `GET /api/v2/districts/9206/prayer-times/week` use camelCase fields. These are separate from the public v2 routes above.

## **Planned Features**
1. **Ramadan and special times integration**
2. **Sun, moon and qibla data**
3. **Real-time notifications via WebSocket**
4. **Prayer times data by calculation methods**

