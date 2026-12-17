import { injectable } from "inversify";
import District from "../models/district.model";
import State from "../models/state.model";
import Country from "../models/country.model";

@injectable()
export class LocationV2Repository {
  searchKeys() {
    return District.find({}, { name: 1, name_en: 1, names: 1, name_normalized: 1, name_search: 1,
      country_id: 1, state_id: 1, admin_region: 1 }).setOptions({ v2: true }).lean();
  }

  districts(filter: Record<string, unknown>, page: number, limit: number) {
    return Promise.all([
      District.find(filter).sort({ name: 1, _id: 1 }).skip((page - 1) * limit).limit(limit).setOptions({ v2: true }).lean(),
      District.countDocuments(filter),
    ]);
  }

  byIds(ids: string[]) {
    return District.find({ _id: { $in: ids } }).setOptions({ v2: true }).lean();
  }

  countries() {
    return Country.find().sort({ name: 1 }).setOptions({ v2: true }).lean();
  }

  countryById(id: string) {
    return Country.findById(id).setOptions({ v2: true }).lean();
  }

  stateById(id: string) {
    return State.findById(id).setOptions({ v2: true }).lean();
  }

  statesByCountry(countryId: string) {
    return State.find({ country_id: countryId }).sort({ name: 1 }).setOptions({ v2: true }).lean();
  }

  districtsByState(stateId: string) {
    return District.find({ state_id: stateId }).sort({ name: 1 }).setOptions({ v2: true }).lean();
  }

  searchParents(type: "countries" | "states", query: string) {
    const search = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const filter = { $or: [{ name: search }, { name_en: search }, { "names.ar": search }] };
    return type === "countries"
      ? Country.find(filter).setOptions({ v2: true }).lean()
      : State.find(filter).setOptions({ v2: true }).lean();
  }

  async country(id: string) {
    const country = await this.countryById(id);
    if (!country) return null;
    const [regions, district_count] = await Promise.all([
      District.distinct("admin_region", { country_id: id, admin_region: { $ne: null } }),
      District.countDocuments({ country_id: id }),
    ]);
    return { country, regions: (regions as string[]).sort(), district_count };
  }

  async withParents(d: any) {
    const [state, country] = await Promise.all([
      this.stateById(d.state_id),
      this.countryById(d.country_id),
    ]);
    return { state, country };
  }

  // Liste yanıtları için eyalet/ülke adlarını tek seferde (2 sorgu) getirir
  async parentMaps(rows: any[]) {
    const sIds = [...new Set(rows.map((r) => r.state_id))];
    const cIds = [...new Set(rows.map((r) => r.country_id))];
    const [states, countries] = await Promise.all([
      State.find({ _id: { $in: sIds } }).setOptions({ v2: true }).lean(),
      Country.find({ _id: { $in: cIds } }).setOptions({ v2: true }).lean(),
    ]);
    const sm = new Map<string, any>(states.map((x: any) => [x._id, x]));
    const cm = new Map<string, any>(countries.map((x: any) => [x._id, x]));
    return (d: any) => ({ state: sm.get(d.state_id), country: cm.get(d.country_id) });
  }

  district(id: string) {
    return District.findById(id).setOptions({ v2: true }).lean();
  }

}
