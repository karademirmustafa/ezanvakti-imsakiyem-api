import { districtTimezone } from "./v2-dates.util";

export const LANGS = ["tr", "en", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "tr";

// Seçilen dilde ad; yoksa Türkçe, o da yoksa Diyanet'in orijinal adı
export function pickName(names: any, lang: Lang, fallback?: string): string | undefined {
  return names?.[lang] || names?.tr || fallback;
}

const HIJRI_AR = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

export function hijriMonth(h: any, lang: Lang) {
  if (lang === "ar") return HIJRI_AR[h.month - 1] ?? h.month_name;
  return lang === "en" ? h.month_name_en || h.month_name : h.month_name;
}

export const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
export const PRAYERS = ["imsak", "gunes", "ogle", "ikindi", "aksam", "yatsi"] as const;
export type PrayerName = (typeof PRAYERS)[number];

// null/undefined alanlar çıktıdan atılır; yanıt kısa ve okunur kalır
function compact<T extends Record<string, unknown>>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined)) as T;
}

export function toLocation(d: any, state?: any, country?: any, match?: Record<string, unknown>, lang: Lang = DEFAULT_LANG) {
  // Diyanet tek eyaletli ülkelerde eyalet adı yerine ülke adını kullanır (ör. AVUSTURYA/AVUSTURYA);
  // bu durumda gerçek idari bölge (admin_region) eyalet olarak gösterilir.
  const placeholder = !!state && !!country && state.name === country.name;
  const st = placeholder
    ? d.admin_region
      ? compact({ name: pickName(d.admin_region_names, lang, d.admin_region), names: d.admin_region_names, code: d.admin_region_code })
      : undefined
    : state
      ? compact({ id: state._id, name: pickName(state.names, lang, state.name), names: state.names })
      : { id: d.state_id };
  const co = country
    ? compact({ id: country._id, iso2: country.iso2, name: pickName(country.names, lang, country.name), names: country.names })
    : { id: d.country_id };
  const name = pickName(d.names, lang, d.name) as string;
  const first = d.display_name && lang === "tr" ? d.display_name : name;
  const parts = [first, (st as any)?.name, (co as any).name].filter(Boolean) as string[];
  const label = parts.filter((p, i) => parts.findIndex((x) => x.toLowerCase() === p.toLowerCase()) === i).join(", ");
  return compact({
    district_id: d._id,
    name,
    names: d.names,
    diyanet_name: d.name,
    display_name: d.display_name,
    label,
    state: st,
    country: co,
    coordinates: d.coordinates
      ? compact({ lat: d.coordinates.latitude, lon: d.coordinates.longitude, confidence: d.coordinates_confidence })
      : undefined,
    timezone: districtTimezone(d),
    ...(match ? { match } : {}),
  });
}

export function toSource(d: any) {
  return d.copied_from
    ? { type: "copied_from_center", center_district_id: d.copied_from, provider: "Diyanet İşleri Başkanlığı" }
    : { type: "diyanet", provider: "Diyanet İşleri Başkanlığı" };
}

// Diyanet'in hesaplanamayan günleri ("1.00:" gibi) null olur ve flags'e yazılır.
export function toTimeRow(r: any, lang: Lang = DEFAULT_LANG) {
  const flags: string[] = [];
  const row: Record<string, unknown> = {
    date: new Date(r.date).toISOString().slice(0, 10),
    hijri: r.hijri_date
      ? {
          day: r.hijri_date.day,
          month: r.hijri_date.month,
          month_name: hijriMonth(r.hijri_date, lang),
          year: r.hijri_date.year,
        }
      : null,
  };
  for (const p of PRAYERS) {
    const v = r.times?.[p];
    if (typeof v === "string" && TIME_RE.test(v)) row[p] = v;
    else {
      row[p] = null;
      if (!flags.includes("no_time_computed")) flags.push("no_time_computed");
    }
  }
  row.flags = flags;
  return row;
}
