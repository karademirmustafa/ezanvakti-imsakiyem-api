import { Request, Response } from "express";
import { inject } from "inversify";
import { controller, httpGet } from "inversify-express-utils";
import { BaseController } from "../base.controller";
import { V2Service } from "../../services/v2.service";
import { validate } from "../../middlewares/validation.middleware";
import { locationV2ValidationSchemas } from "../../validations/v2/location.v2.validation";
import { MESSAGES } from "../../constants/messages.constants";
import { resolveLanguage } from "../../utils/language.util";
import { LocationTypes } from "../../constants/enums";
import {
  transformCountry,
  transformState,
  transformDistrict,
} from "../../utils/v2-transform.util";

/**
 * v2 RESTful konum uçları.
 * Hiyerarşi: /countries -> /countries/:id/states -> /states/:id/districts -> /districts/:id
 * Çok dilli: ?lang=tr|en|ar (varsayılan tr)
 */
@controller("/api/v2")
export class LocationV2Controller extends BaseController {
  constructor(
    @inject(V2Service)
    private locationService: V2Service
  ) {
    super();
  }

  // ---- Countries ----
  @httpGet("/countries", validate(locationV2ValidationSchemas.langQuery))
  async getCountries(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const data = await this.locationService.countries();
    res.success(
      data.map((c) => transformCountry(c, lang)),
      MESSAGES.ENDPOINT.COUNTRIES_FETCHED,
      200,
      { lang }
    );
  }

  @httpGet(
    "/countries/:countryId",
    validate(locationV2ValidationSchemas.countryId),
    validate(locationV2ValidationSchemas.langQuery)
  )
  async getCountry(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const country = await this.locationService.countryById(
      req.params.countryId
    );
    if (!country) return res.notFound(MESSAGES.ENDPOINT.COUNTRY_NOT_FOUND);
    res.success(transformCountry(country, lang), MESSAGES.ENDPOINT.COUNTRY_DETAILS_FETCHED, 200, { lang });
  }

  @httpGet(
    "/countries/:countryId/states",
    validate(locationV2ValidationSchemas.countryId),
    validate(locationV2ValidationSchemas.langQuery)
  )
  async getStatesOfCountry(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const data = await this.locationService.statesByCountry(
      req.params.countryId
    );
    res.success(
      (data || []).map((s) => transformState(s, lang)),
      MESSAGES.ENDPOINT.STATES_FETCHED,
      200,
      { lang }
    );
  }

  // ---- States ----
  @httpGet(
    "/states/:stateId",
    validate(locationV2ValidationSchemas.stateId),
    validate(locationV2ValidationSchemas.langQuery)
  )
  async getState(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const state = await this.locationService.stateById(
      req.params.stateId
    );
    if (!state) return res.notFound(MESSAGES.ENDPOINT.STATE_NOT_FOUND);
    res.success(transformState(state, lang), MESSAGES.ENDPOINT.STATE_DETAILS_FETCHED, 200, { lang });
  }

  @httpGet(
    "/states/:stateId/districts",
    validate(locationV2ValidationSchemas.stateId),
    validate(locationV2ValidationSchemas.langQuery)
  )
  async getDistrictsOfState(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const data = await this.locationService.districtsByState(
      req.params.stateId
    );
    res.success(
      (data || []).map((d) => transformDistrict(d, lang)),
      MESSAGES.ENDPOINT.DISTRICTS_FETCHED,
      200,
      { lang }
    );
  }

  // ---- Districts ----
  @httpGet(
    "/districts/:districtId",
    validate(locationV2ValidationSchemas.districtId),
    validate(locationV2ValidationSchemas.langQuery)
  )
  async getDistrict(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const district = await this.locationService.districtWithParents(
      req.params.districtId
    );
    if (!district) return res.notFound(MESSAGES.ENDPOINT.DISTRICT_NOT_FOUND);
    res.success(
      {
        ...transformDistrict(district, lang),
        state: (district as any).state_id
          ? transformState((district as any).state_id, lang)
          : null,
        country: (district as any).country_id
          ? transformCountry((district as any).country_id, lang)
          : null,
      },
      MESSAGES.ENDPOINT.DISTRICT_DETAILS_FETCHED,
      200,
      { lang }
    );
  }

  // ---- Search ----
  @httpGet("/search", validate(locationV2ValidationSchemas.search))
  async search(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const q = req.query.q as string;
    const type = req.query.type as LocationTypes;

    let data: any[] = [];
    if (type === LocationTypes.COUNTRIES) {
      data = (await this.locationService.searchParents(type, q)).map((c) =>
        transformCountry(c, lang)
      );
    } else if (type === LocationTypes.STATES) {
      data = (await this.locationService.searchParents(type, q)).map((s) =>
        transformState(s, lang)
      );
    } else if (type === LocationTypes.DISTRICTS) {
      data = (await this.locationService.search(q, undefined, 50)).map((d) =>
        transformDistrict(d, lang)
      );
    }

    res.success(data, MESSAGES.ENDPOINT.SEARCH_RESULTS_FETCHED, 200, {
      lang,
      type,
      query: q,
    });
  }
}
