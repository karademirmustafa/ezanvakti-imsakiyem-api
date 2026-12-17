import { Schema } from "mongoose";

// v2 için eklenen alanlar. v1 yanıtları bu alanları içermemeli (geriye uyumluluk);
// v2 sorguları .setOptions({ v2: true }) ile bu temizliği atlar.
export const V2_ONLY_FIELDS = [
  "coordinates", "coordinates_confidence", "location", "timezone", "display_name",
  "name_normalized", "name_search", "names", "geonameid", "iso2", "copied_from",
  "admin_region", "admin_region_code", "admin_region_names",
];

export function hideV2Fields(schema: Schema) {
  const strip = function (this: any, res: any) {
    if (!res || this.getOptions?.().v2) return;
    for (const r of Array.isArray(res) ? res : [res]) {
      const o = r && typeof r === "object" ? (r.$__ ? r._doc : r) : null;
      if (o) for (const k of V2_ONLY_FIELDS) delete o[k];
    }
  };
  schema.post("find", strip);
  schema.post("findOne", strip);
}
