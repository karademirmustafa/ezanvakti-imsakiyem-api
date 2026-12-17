import * as Joi from "joi";
import { LANGS } from "../../utils/v2-location.util";
import { PrayerTimePeriods } from "../../constants/enums";

const lang = Joi.string().valid(...LANGS);
const lat = Joi.number().min(-90).max(90);
const lon = Joi.number().min(-180).max(180);
const radius_km = Joi.number().min(1).max(500).default(50);
const q = Joi.string().trim().min(2).max(80);
const day = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/);
const selector = { lang, district: Joi.string(), lat, lon, radius_km };
export const geoSchemas = {
  lang: { query: Joi.object({ lang }) },
  districts: { query: Joi.object({
    lang, countryId: Joi.string(), stateId: Joi.string(), region: Joi.string(), q,
    page: Joi.number().integer().min(1).max(1000000).default(1),
    limit: Joi.number().integer().min(1).max(500).default(50),
  }) },
  search: { query: Joi.object({
    lang, q: q.required(), country: Joi.string(), limit: Joi.number().integer().min(1).max(50).default(10),
  }) },
  nearest: { query: Joi.object({
    lang, lat: lat.required(), lon: lon.required(), radius_km,
    limit: Joi.number().integer().min(1).max(20).default(5),
  }) },
  times: { query: Joi.object({
    ...selector, date: day, from: day, to: day,
    period: Joi.string().valid(PrayerTimePeriods.DAILY, PrayerTimePeriods.WEEKLY,
      PrayerTimePeriods.MONTHLY, PrayerTimePeriods.YEARLY),
  }) },
  next: { query: Joi.object(selector) },
};
