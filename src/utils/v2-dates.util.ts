import { MESSAGES } from "../constants/messages.constants";
import moment from "moment-timezone";
import { V2Error } from "../errors/v2.error";

export const DEFAULT_TZ = "Europe/Istanbul";
export const MAX_RANGE_DAYS = 366;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function districtTimezone(d: any): string | undefined {
  // Near a border, the closest geocoded point may belong to another time zone.
  const countryId = d.country_id?._id ?? d.country_id;
  return countryId === "2" ? DEFAULT_TZ : d.timezone;
}

export function localToday(tz: string): string {
  return moment.tz(new Date(), tz).format("YYYY-MM-DD");
}

// vakit kayıtları yerel gün 00:00Z olarak saklanır; bu yüzden tarih karşılaştırması UTC ile yapılır
export function dayToDate(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

export interface RangeQuery {
  from?: string;
  to?: string;
  period?: "daily" | "weekly" | "monthly" | "yearly";
  date?: string;
}

export function resolveRange(q: RangeQuery, tz: string): { from: string; to: string } {
  for (const k of ["from", "to", "date"] as const) {
    const v = q[k];
    if (v !== undefined && (!DAY.test(v) || !moment.utc(v, "YYYY-MM-DD", true).isValid())) {
      throw new V2Error(400, "INVALID_DATE", MESSAGES.VALIDATION.DATE_FORMAT, { field: k });
    }
  }
  let from: string, to: string;
  if (q.from || q.to) {
    if (!q.from || !q.to) throw new V2Error(400, "RANGE_INCOMPLETE", MESSAGES.V2.INCOMPLETE);
    ({ from, to } = { from: q.from, to: q.to });
  } else {
    const base = moment.utc(q.date || localToday(tz), "YYYY-MM-DD");
    switch (q.period || "daily") {
      case "daily":
        from = to = base.format("YYYY-MM-DD");
        break;
      case "weekly":
        from = base.format("YYYY-MM-DD");
        to = base.clone().add(6, "days").format("YYYY-MM-DD");
        break;
      case "monthly":
        from = base.clone().startOf("month").format("YYYY-MM-DD");
        to = base.clone().endOf("month").format("YYYY-MM-DD");
        break;
      default:
        from = base.clone().startOf("year").format("YYYY-MM-DD");
        to = base.clone().endOf("year").format("YYYY-MM-DD");
    }
  }
  const days = moment.utc(to).diff(moment.utc(from), "days") + 1;
  if (days < 1) throw new V2Error(400, "RANGE_INVALID", MESSAGES.V2.INVALID_RANGE);
  if (days > MAX_RANGE_DAYS)
    throw new V2Error(400, "RANGE_TOO_LARGE", MESSAGES.V2.TOO_LARGE(MAX_RANGE_DAYS), { max_days: MAX_RANGE_DAYS });
  return { from, to };
}
