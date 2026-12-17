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
import { pickName, toLocation } from "../../utils/v2-location.util";

@controller("/api/v2/locations")
export class V2LocationController extends BaseController {
  constructor(@inject(V2Service) private svc: V2Service) {
    super();
  }

  @httpGet("/countries", validate(geoSchemas.lang))
  async countries(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const rows: any[] = await this.svc.countries();
    res.success(rows.map((c) => ({ id: c._id, iso2: c.iso2, name: pickName(c.names, lang, c.name), names: c.names, diyanet_name: c.name })), undefined, 200, { count: rows.length });
  }

  @httpGet("/countries/:id", validate(geoSchemas.lang))
  async country(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const r = await this.svc.country(req.params.id);
    if (!r) throw new V2Error(404, "COUNTRY_NOT_FOUND", MESSAGES.ENDPOINT.COUNTRY_NOT_FOUND);
    res.success({
      id: r.country._id,
      iso2: (r.country as any).iso2,
      name: pickName((r.country as any).names, lang, r.country.name),
      names: (r.country as any).names,
      diyanet_name: r.country.name,
      district_count: r.district_count,
      regions: r.regions,
    });
  }

  @httpGet("/districts", validate(geoSchemas.districts))
  async districts(req: Request, res: Response) {
    const q = req.query as any;
    const lang = resolveLanguage(req);
    const { items, total } = await this.svc.districts(q, q.page, q.limit);
    const pm = await this.svc.parentMaps(items);
    res.success(items.map((d: any) => toLocation(d, pm(d).state, pm(d).country, undefined, lang)), undefined, 200, {
      pagination: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) },
    });
  }

  @httpGet("/districts/:id", validate(geoSchemas.lang))
  async district(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const d: any = await this.svc.district(req.params.id);
    if (!d) throw new V2Error(404, "DISTRICT_NOT_FOUND", MESSAGES.ENDPOINT.DISTRICT_NOT_FOUND);
    const { state, country } = await this.svc.withParents(d);
    res.success(toLocation(d, state, country, undefined, lang));
  }

  @httpGet("/search", validate(geoSchemas.search))
  async search(req: Request, res: Response) {
    const q = req.query as any;
    const lang = resolveLanguage(req);
    const rows = await this.svc.search(q.q, q.country, q.limit);
    const pm = await this.svc.parentMaps(rows);
    res.success(rows.map((d: any) => toLocation(d, pm(d).state, pm(d).country, undefined, lang)), undefined, 200, { count: rows.length });
  }

  @httpGet("/nearest", validate(geoSchemas.nearest))
  async nearest(req: Request, res: Response) {
    const q = req.query as any;
    const lang = resolveLanguage(req);
    const rows = await this.svc.nearest(q.lat, q.lon, q.radius_km, q.limit);
    if (!rows.length)
      throw new V2Error(404, "NO_DISTRICT_NEARBY", MESSAGES.V2.NO_DISTRICT(q.radius_km), { radius_km: q.radius_km });
    const pm = await this.svc.parentMaps(rows);
    res.success(rows.map((d) => toLocation(d, pm(d).state, pm(d).country, { distance_km: +(d.dist_m / 1000).toFixed(2), method: "nearest" }, lang)), undefined, 200, {
      count: rows.length,
      radius_km: q.radius_km,
    });
  }
}
