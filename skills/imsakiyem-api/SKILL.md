---
name: imsakiyem-api
description: Integrate or debug İmsakiyem prayer times via the public API, a local instance or an offline JSON export. Use for namaz vakitleri, ezan vakti, imsakiye, district search, GPS matching, next prayer and annual schedules. Not for calculating prayer times locally or for unrelated providers.
---

# İmsakiyem API integration

Choose the requested source first. Respond in the user's language. Preserve the project's framework and existing v1 clients unless a migration is requested.

## Choose one source

- **Local JSON / Çevrimdışı JSON**: When given an export or asked for offline mode, use the file only. Do not upload it, call a server or silently fall back to the network. No API, database or key is needed.
- **Public API / Canlı API**: Otherwise use the compact v2 GET endpoints below on `https://ezanvakti.imsakiyem.com`. No signup, key or login is needed.
- **Self-hosted / Yerel sunucu**: Only when explicitly requested, set the trusted base URL in app configuration. Local development defaults to `http://127.0.0.1:3000` on the same machine. A phone's loopback is the phone, not your laptop. Use the supplied reachable host. Do not scan the LAN, expose services or send credentials over HTTP.

## Read an offline export

Open `prayer-times.YYYY.json` as UTF-8 JSON. Unlike the API, `data` is an array; each row contains nested `times`, `hijri_date` and `meta`. Join the string `district_id` to `_id` in `prayer-times.districts.json`. Use IDs from the same year. For an already loaded small file:

```js
function offlineDay(file, district, day) {
  const row = file.data.find(r =>
    String(r.district_id) === String(district) && r.date.slice(0, 10) === day
  )
  return row?.times ?? null
}
```

For large files stream the `data` array with a JSON parser into a local index keyed by (district_id, day). Do not load an annual file on each render or assume it is NDJSON. Keep the leading YYYY-MM-DD even if the value ends in Z. Do not invent a missing row. For an offline next-prayer countdown require the district time zone and the adjacent days.

The [two-row fixture](https://ezanvakti.imsakiyem.com/samples/prayer-times.2027.json) has Yüksekova 9509 and Gölbaşı 100008 on 2027-01-01. Expected imsak: 05:44 and 06:33 respectively. It is not a full calendar.

## Choose a location

- For a named place, URL-encode the query: `/api/v2/locations/search?q=yuksekova&country=2`. Read `data[]`, display `label` and retain the selected `district_id` as a **string**. Search takes 2-80 characters. The optional `country` is a country ID, not ISO (2 = Türkiye). If ambiguous, offer the candidates instead of picking the first.
- For a picker use `/api/v2/locations/countries`, then `/api/v2/locations/districts?countryId=2&page=1&limit=50`. Follow `meta.pagination.pages` only as needed. Do not loop over every location.
- Use GPS only with permission. Offer manual search if denied. `/api/v2/locations/nearest?lat=37.54627&lon=44.25827` returns nearby candidates, not administrative boundaries. Check `match.distance_km` and ask the user to confirm. Avoid storing or logging raw coordinates and request URLs.
- For times supply either `district` or both `lat` and `lon`. Coordinates select the first of up to five nearest candidates with data (default radius 50 km, `radius_km` 1-500). Prefer the confirmed district ID for repeat calls.

## Fetch a timetable

```js
async function prayerTimes(district, date, period = "daily", lang = "tr", base = "https://ezanvakti.imsakiyem.com") {
  const query = new URLSearchParams({ district, period, lang })
  if (date) query.set("date", date)
  const response = await fetch(new URL("/api/v2/times?" + query, base))
  if (response.status === 429) {
    const seconds = response.headers.get("Retry-After")
    throw Object.assign(new Error("Rate limited"), { retryAfter: seconds })
  }
  if (!response.ok) throw new Error("HTTP " + response.status)
  const { success, data, meta } = await response.json()
  if (!success || !data?.times?.length) throw new Error("No prayer times")
  return { location: data.location, times: data.times, timezone: meta.timezone }
}
```

- Example: `await prayerTimes("9509", "2027-01-01")`. Omit date for the district's local today. `lang` is tr (default), en or ar; the six field names do not change.
- `period`: daily (default), weekly (seven days starting on date), monthly or yearly (calendar month/year containing date). For 2027 use `/api/v2/times?district=9509&date=2027-01-01&period=yearly`, not `year=2027`. Keep date and query order stable across requests.
- For an inclusive range, use `/api/v2/times?district=100008&from=2027-02-08&to=2027-02-09` (both bounds, max 366 days). Do not mix with period/date. Only available days return; find rows by date. For Ramadan filter by `row.hijri?.month === 9` and check the requested Hijri year.
- `data.times[]`: local `date` (YYYY-MM-DD) and **flat** HH:mm fields `imsak`, `gunes`, `ogle`, `ikindi`, `aksam`, `yatsi`. Display null as unavailable, never midnight. Check `flags` for `no_time_computed`. Do not shift dates through UTC or assume the device time zone.
- Display `data.location.label`. Gölbaşı retains ID 100008 even if `data.source.center_district_id` is 9206 (Ankara). Do not replace the selected district with its source.
- `/api/v2/times/next?district=9509` uses server time, not a supplied date. Handle nullable `data.current` and `data.next`. Use `next.at` with its offset for a local countdown; refresh at the boundary, not every second.

## Handle failures and test

- Check HTTP status before JSON. A 400 indicates invalid input; on 404 check `error.code` for missing location or coverage. Offer another selection. Do not invent times.
- Share concurrent requests and obey Cache-Control, including no-store. Keep location, language and date in cache keys. On 429 stop requests for Retry-After seconds; check X-RateLimit-Scope (general or miss). Never bypass a quota by switching identities.
- Standard production quota: 3,000 requests per rolling 300 seconds per IP, including up to 600 cache misses. HIT and COALESCED count toward the total. Optional higher quotas are for backends only. Do not embed tokens in mobile apps, browsers or prompts.
- Test with a fixture for a fixed local date, denied GPS, an ambiguous search, missing times, 404 and a non-JSON 429. For a live smoke check use one fixed date, not a load test.
- For native apps see [Kotlin](https://developer.imsakiyem.com/sdk#android) and [Swift](https://developer.imsakiyem.com/sdk#ios). For other paths or v1 consult the [OpenAPI contract](https://ezanvakti.imsakiyem.com/api-docs/json).
