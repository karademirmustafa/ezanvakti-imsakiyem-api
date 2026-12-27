# Redis response cache

After a successful timetable or location import, run `npm run cache:refresh`
from the application root, or `node tools/refresh-cache.cjs` in the runtime
container. The API does not watch external MongoDB writes. Do not run the
command mid-import.

Persist the writable `/app/cache-state` directory and share it across API
instances using the same Redis. The command atomically changes the cache key
revision. Active processes notice within two seconds, including the in-memory
location search index. Existing Redis entries expire naturally. The first
request for each URL reloads it from MongoDB. Do not flush Redis.

Annual Redis responses expire after at most seven days (`YEARLY_CACHE_TIME`,
seconds). Implicit years and months also expire at the local calendar boundary.
Monthly responses last up to 24 hours. Daily and weekly responses expire at
local midnight. Location lists use `LONG_CACHE_TIME` (default seven days);
custom ranges and searches use `SHORT_CACHE_TIME` (default one hour).
Coordinate requests never exceed five minutes and are not browser cached.
The compact public HTTP cache lifetime is capped at one hour independently
of Redis. A revision change cannot purge a downstream browser cache.
