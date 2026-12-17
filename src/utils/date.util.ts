import { PrayerTimePeriods } from "../constants/enums";
import moment from "moment-timezone";


export function calculateDateRange(period: string, startDateStr?: string) {
  const startDate = startDateStr ? new Date(startDateStr) : new Date();
  const endDate = new Date(startDate);

  switch (period) {
    case PrayerTimePeriods.DAILY:
      break;
    case PrayerTimePeriods.WEEKLY:
      endDate.setDate(startDate.getDate() + 7);
      break;
    case PrayerTimePeriods.MONTHLY:
      startDate.setTime(moment.tz(startDate, DEFAULT_TIMEZONE).startOf("month").valueOf());
      endDate.setTime(moment.tz(startDate, DEFAULT_TIMEZONE).endOf("month").valueOf());
      break;
    case PrayerTimePeriods.YEARLY:
      startDate.setTime(moment.tz(startDate, DEFAULT_TIMEZONE).startOf("year").valueOf());
      endDate.setTime(moment.tz(startDate, DEFAULT_TIMEZONE).endOf("year").valueOf());
      break;
    case PrayerTimePeriods.RANGE:
      break;
    default:
      throw new Error("Invalid period. Allowed values: daily, weekly, monthly, yearly, range.");
  }

  return { startDate, endDate };
}


const DEFAULT_TIMEZONE = "Europe/Istanbul";

export const adjustDateToTimezone = (
  date: Date | string,
  timezone: string = DEFAULT_TIMEZONE,
  isEndOfDay: boolean = false
): Date => {
  if (!date) throw new Error("Geçersiz tarih");

  const momentDate = moment.tz(date, timezone);

  const adjustedDate = isEndOfDay
    ? momentDate.endOf("day").toDate()
    : momentDate.startOf("day").toDate();

  return adjustedDate;
};
