import { Languages } from "../constants/enums";
import { hijriMonth } from "./v2-location.util";
import { districtTimezone } from "./v2-dates.util";

/**
 * v2 dönüşüm yardımcıları.
 * DB dökümanlarını (lean) sade, dile duyarlı v2 çıktısına çevirir.
 * lang=en ise yerelleştirilmiş `name` alanı name_en değerini taşır.
 */

const localizedName = (
  doc: { name?: string; name_en?: string; names?: Record<string, string> },
  lang: Languages
): string => {
  if (doc.names?.[lang]) return doc.names[lang];
  if (lang === Languages.EN) return doc.name_en || doc.name || "";
  return doc.name || doc.name_en || "";
};

export const transformCountry = (c: any, lang: Languages) => {
  if (!c) return null;
  return {
    id: c._id,
    name: localizedName(c, lang),
    timezone: c.timezone ?? null,
  };
};

export const transformState = (s: any, lang: Languages) => {
  if (!s) return null;
  return {
    id: s._id,
    name: localizedName(s, lang),
    countryId: s.country_id ?? null,
    timezone: s.timezone ?? null,
  };
};

export const transformDistrict = (d: any, lang: Languages) => {
  if (!d) return null;
  return {
    id: d._id,
    name: localizedName(d, lang),
    displayName: d.display_name,
    copiedFrom: d.copied_from,
    stateId: typeof d.state_id === "object" ? d.state_id?._id : d.state_id,
    countryId:
      typeof d.country_id === "object" ? d.country_id?._id : d.country_id,
    coordinates:
      d.coordinates &&
      (d.coordinates.latitude != null || d.coordinates.longitude != null)
        ? {
            latitude: d.coordinates.latitude ?? null,
            longitude: d.coordinates.longitude ?? null,
          }
        : null,
    timezone: districtTimezone(d) ?? null,
    gmtOffset: d.gmt_offset ?? null,
  };
};

export const transformHijri = (h: any, lang: Languages) => {
  if (!h) return null;
  return {
    day: h.day,
    month: h.month,
    monthName: hijriMonth(h, lang),
    year: h.year,
    fullDate: h.full_date,
  };
};

/**
 * Tek bir namaz vakti kaydını sadeleştirir (konum bilgisi hariç —
 * konum üst seviyede bir kez verilir).
 */
export const transformPrayerTime = (p: any, lang: Languages) => {
  if (!p) return null;
  return {
    date: p.date,
    hijriDate: transformHijri(p.hijri_date, lang),
    times: p.times,
  };
};

/**
 * Populate edilmiş bir namaz vakti kaydından konum hiyerarşisini çıkarır.
 * (district_id -> state_id, country_id populate edilmiş olmalı)
 */
export const extractLocationFromPrayerTime = (p: any, lang: Languages) => {
  const district = p?.district_id;
  if (!district || typeof district !== "object") return null;
  return {
    district: transformDistrict(district, lang),
    state: district.state_id ? transformState(district.state_id, lang) : null,
    country: district.country_id
      ? transformCountry(district.country_id, lang)
      : null,
  };
};
