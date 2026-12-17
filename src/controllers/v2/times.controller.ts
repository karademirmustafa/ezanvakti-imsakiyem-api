import { controller, httpGet } from "inversify-express-utils";
import { inject } from "inversify";
import { Request, Response } from "express";
import { BaseController } from "../base.controller";
import { V2Service } from "../../services/v2.service";
import { validate } from "../../middlewares/validation.middleware";
import { geoSchemas } from "../../validations/v2/geo.validation";
import { V2Error } from "../../errors/v2.error";
import { MESSAGES } from "../../constants/messages.constants";
import { resolveLanguage } from "../../utils/language.util";
import moment from "moment-timezone";
import { Lang, PRAYERS, TIME_RE, toLocation, toSource, toTimeRow } from "../../utils/v2-location.util";
import { DEFAULT_TZ, districtTimezone, resolveRange } from "../../utils/v2-dates.util";

type Picked = { lang: Lang; d: any; match?: Record<string, unknown>; rows: any[]; from: string; to: string };

@controller("/api/v2/times")
export class V2TimesController extends BaseController {
  constructor(@inject(V2Service) private svc: V2Service) {
    super();
  }

  // district ya da lat+lon ile ilçeyi seçer; aralık için verisi olan ilk adayı döner
  private async pick(req: Request, instant?: Date): Promise<Picked> {
    const q = req.query as any;
    const lang = resolveLanguage(req);
    const hasGeo = q.lat !== undefined || q.lon !== undefined;
    if (q.district && hasGeo) throw new V2Error(400, "AMBIGUOUS_LOCATION", MESSAGES.V2.AMBIGUOUS);
    if (!q.district && (q.lat === undefined || q.lon === undefined))
      throw new V2Error(400, "LOCATION_REQUIRED", MESSAGES.V2.LOCATION);

    const range = async (d: any) => {
      const tz = districtTimezone(d) || DEFAULT_TZ;
      if (instant) {
        const now = moment.tz(instant, tz);
        const today = now.format("YYYY-MM-DD");
        const from = now.clone().subtract(1, "day").format("YYYY-MM-DD");
        const to = now.clone().add(1, "day").format("YYYY-MM-DD");
        const rows = await this.svc.timesBetween(d._id, from, to);
        const hasToday = rows.some(r => r.date.toISOString().slice(0, 10) === today);
        return { from, to, today, rows: hasToday ? rows : [] };
      }
      const { from, to } = resolveRange(q, tz);
      return { from, to, rows: await this.svc.timesBetween(d._id, from, to) };
    };

    if (q.district) {
      const d: any = await this.svc.district(q.district);
      if (!d) throw new V2Error(404, "DISTRICT_NOT_FOUND", MESSAGES.ENDPOINT.DISTRICT_NOT_FOUND, { district_id: q.district });
      const r = await range(d);
      if (!r.rows.length && r.today) throw new V2Error(404, "NO_TIMES_FOR_DATE", MESSAGES.V2.NO_TIMES, { date: r.today });
      if (!r.rows.length) throw new V2Error(404, "NO_TIMES_FOR_RANGE", MESSAGES.V2.NO_TIMES, { from: r.from, to: r.to });
      return { lang, d, ...r };
    }
    // En yakın aday verisi olmayabilir (ör. Diyanet'ten kalkmış ilçe): ilk 5 adaydan verisi olan seçilir
    const candidates = await this.svc.nearest(q.lat, q.lon, q.radius_km, 5);
    if (!candidates.length)
      throw new V2Error(404, "NO_DISTRICT_NEARBY", MESSAGES.V2.NO_DISTRICT(q.radius_km), { radius_km: q.radius_km });
    for (const d of candidates) {
      const r = await range(d);
      if (!r.rows.length) continue;
      return { lang, d, match: { distance_km: +(d.dist_m / 1000).toFixed(2), method: "nearest" }, ...r };
    }
    throw new V2Error(404, "NO_TIMES_FOR_RANGE", MESSAGES.V2.NEARBY_TIMES);
  }

  // GET /api/v2/times?district=9541            → bugün
  // GET /api/v2/times?lat=41&lon=29&period=monthly&date=2027-03-01
  // GET /api/v2/times?district=9541&from=2027-01-01&to=2027-01-31
  @httpGet("/", validate(geoSchemas.times))
  async times(req: Request, res: Response) {
    const { lang, d, match, rows, from, to } = await this.pick(req);
    const { state, country } = await this.svc.withParents(d);
    res.success({ location: toLocation(d, state, country, match, lang), source: toSource(d), times: rows.map((r) => toTimeRow(r, lang)) },
      undefined, 200, { count: rows.length, from, to, timezone: districtTimezone(d) || DEFAULT_TZ });
  }

  // GET /api/v2/times/next?district=9541 → şu anki ve sıradaki vakit
  @httpGet("/next", validate(geoSchemas.next))
  async next(req: Request, res: Response) {
    const instant = new Date();
    const { lang, d, match, rows } = await this.pick(req, instant);
    const { state, country } = await this.svc.withParents(d);
    const tz = districtTimezone(d) || DEFAULT_TZ;
    const now = moment.tz(instant, tz);

    // Gün içinde saatler artan sıradadır; gece yarısını aşan değer (ör. yatsı 01:10) ertesi güne kaydırılır
    const seq: { name: string; at: moment.Moment }[] = [];
    rows.forEach((r) => {
      const base = moment.tz(r.date.toISOString().slice(0, 10), "YYYY-MM-DD", tz);
      let dayShift = 0, prev = -1;
      for (const p of PRAYERS) {
        const t = r.times?.[p];
        if (typeof t !== "string" || !TIME_RE.test(t)) continue;
        const [h, m] = t.split(":").map(Number);
        const mins = h * 60 + m;
        if (mins < prev) dayShift = 1;
        prev = mins;
        seq.push({ name: p, at: base.clone().add(dayShift, "day").hour(h).minute(m).second(0) });
      }
    });
    seq.sort((a, b) => a.at.valueOf() - b.at.valueOf());
    const nxt = seq.find((s) => s.at.isAfter(now));
    const cur = [...seq].reverse().find((s) => !s.at.isAfter(now));
    const fmt = (s?: { name: string; at: moment.Moment }) => (s ? { name: s.name, time: s.at.format("HH:mm"), at: s.at.format() } : null);
    res.success({
      location: toLocation(d, state, country, match, lang),
      source: toSource(d),
      now: now.format(),
      current: fmt(cur),
      next: nxt ? { ...fmt(nxt), remaining_seconds: nxt.at.diff(now, "seconds") } : null,
    }, undefined, 200, { timezone: tz });
  }
}
