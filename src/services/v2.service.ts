import { injectable, inject } from "inversify";
import { LocationV2Repository } from "../repositories/location-v2.repository";
import { DistrictRepository } from "../repositories/district.repository";
import { PrayerTimeRepository } from "../repositories/prayer-time.repository";
import { dayToDate } from "../utils/v2-dates.util";
import { cacheRevision } from "../utils/cache-revision.util";

export function normalizeQuery(s: string): string {
  return s
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/ß/g, "ss")
    .replace(/ø/g, "o")
    .replace(/ł/g, "l")
    .replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

type SearchItem = { id: string; country: string; state: string; region?: string; keys: string[] };
const SEARCH_INDEX_TTL_MS = 60 * 60 * 1000;
let searchIndexCache: { at: number; revision: string; items: SearchItem[] } | null = null;
let searchIndexLoading: { revision: string; items: Promise<SearchItem[]> } | null = null;

async function searchIndex(repo: LocationV2Repository): Promise<SearchItem[]> {
  const revision = await cacheRevision();
  if (searchIndexCache?.revision === revision && Date.now() - searchIndexCache.at < SEARCH_INDEX_TTL_MS) return searchIndexCache.items;
  if (searchIndexLoading?.revision !== revision) {
    const loading = (async () => {
      const rows: any[] = await repo.searchKeys();
      const items = rows.map((r) => ({
        id: r._id as string,
        country: r.country_id as string,
        state: r.state_id as string,
        region: r.admin_region as string | undefined,
        keys: [r.name_normalized, ...(r.name_search || []), ...[r.name, r.name_en, ...Object.values(r.names || {})].filter(Boolean).map(normalizeQuery)].filter((k): k is string => typeof k === "string" && k.length > 0),
      }));
      if (searchIndexLoading?.revision === revision) searchIndexCache = { at: Date.now(), revision, items };
      return items;
    })().finally(() => {
      if (searchIndexLoading?.revision === revision) searchIndexLoading = null;
    });
    searchIndexLoading = { revision, items: loading };
  }
  return searchIndexLoading.items;
}

@injectable()
export class V2Service {
  constructor(
    @inject(LocationV2Repository) private locations: LocationV2Repository,
    @inject(DistrictRepository) private districtRepo: DistrictRepository,
    @inject(PrayerTimeRepository) private prayers: PrayerTimeRepository
  ) {}

  countries() { return this.locations.countries(); }
  countryById(id: string) { return this.locations.countryById(id); }
  stateById(id: string) { return this.locations.stateById(id); }
  statesByCountry(id: string) { return this.locations.statesByCountry(id); }
  districtsByState(id: string) { return this.locations.districtsByState(id); }
  searchParents(type: "countries" | "states", q: string) { return this.locations.searchParents(type, q); }
  districtWithParents(id: string) { return this.districtRepo.findByIdWithHierarchy(id); }
  country(id: string) { return this.locations.country(id); }
  district(id: string) { return this.locations.district(id); }
  withParents(d: any) { return this.locations.withParents(d); }
  parentMaps(rows: any[]) { return this.locations.parentMaps(rows); }

  async districts(
    filter: { countryId?: string; stateId?: string; region?: string; q?: string },
    page: number,
    limit: number
  ) {
    const f: Record<string, unknown> = {};
    if (filter.q) {
      const nq = normalizeQuery(filter.q);
      const ids = nq ? await this.matchIds(nq, filter) : [];
      f._id = { $in: ids };
    } else {
      if (filter.countryId) f.country_id = filter.countryId;
      if (filter.stateId) f.state_id = filter.stateId;
      if (filter.region) f.admin_region = filter.region;
    }
    const [items, total] = await this.locations.districts(f, page, limit);
    return { items, total };
  }

  private async matchIds(nq: string, f: { countryId?: string; stateId?: string; region?: string }) {
    const index = await searchIndex(this.locations);
    const scored: { id: string; score: number }[] = [];
    for (const it of index) {
      if (f.countryId && it.country !== f.countryId) continue;
      if (f.stateId && it.state !== f.stateId) continue;
      if (f.region && it.region !== f.region) continue;
      let best = Infinity;
      for (const k of it.keys) {
        const i = k.indexOf(nq);
        if (i < 0) continue;
        const sc = (i === 0 ? 0 : 1000) + k.length;
        if (sc < best) best = sc;
      }
      if (best !== Infinity) scored.push({ id: it.id, score: best });
    }
    scored.sort((a, b) => a.score - b.score);
    return scored.map((x) => x.id);
  }

  async search(q: string, countryId: string | undefined, limit: number) {
    const nq = normalizeQuery(q);
    if (!nq) return [];
    const top = (await this.matchIds(nq, { countryId })).slice(0, limit);
    if (!top.length) return [];
    const rows: any[] = await this.locations.byIds(top);
    const byId = new Map(rows.map((r) => [r._id, r]));
    return top.map((id) => byId.get(id)).filter(Boolean);
  }

  nearest(lat: number, lon: number, radiusKm: number, limit: number) {
    return this.districtRepo.nearest(lat, lon, radiusKm, limit);
  }

  timesBetween(districtId: string, from: string, to: string) {
    return this.prayers.findRawBetweenDates(districtId, dayToDate(from), dayToDate(to));
  }
}
