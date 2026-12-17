import { Request, Response } from "express";
import { inject } from "inversify";
import { controller, httpGet } from "inversify-express-utils";
import { BaseController } from "../base.controller";
import { PrayerService } from "../../services/prayer-time.service";
import { V2Service } from "../../services/v2.service";
import { validate } from "../../middlewares/validation.middleware";
import { prayerTimeV2ValidationSchemas } from "../../validations/v2/prayer-time.v2.validation";
import { MESSAGES } from "../../constants/messages.constants";
import { resolveLanguage } from "../../utils/language.util";
import { PrayerTimePeriods, Languages } from "../../constants/enums";
import { DEFAULT_TZ, dayToDate, resolveRange } from "../../utils/v2-dates.util";
import {
  transformCountry,
  transformState,
  transformDistrict,
  transformPrayerTime,
} from "../../utils/v2-transform.util";

/**
 * v2 namaz vakti uçları (RESTful kısayollar).
 * /api/v2/districts/:districtId/prayer-times/today|week|month|year
 * /api/v2/districts/:districtId/prayer-times?from=&to=&page=&limit=
 * Konum bilgisi yanıtta bir kez verilir; her kayıtta tekrar etmez.
 */
@controller("/api/v2/districts")
export class PrayerTimeV2Controller extends BaseController {
  constructor(
    @inject(PrayerService)
    private prayerService: PrayerService,
    @inject(V2Service)
    private locationService: V2Service
  ) {
    super();
  }

  @httpGet(
    "/:districtId/prayer-times/today",
    validate(prayerTimeV2ValidationSchemas.scope)
  )
  async today(req: Request, res: Response) {
    return this.respondWithPeriod(req, res, PrayerTimePeriods.DAILY, "today");
  }

  @httpGet(
    "/:districtId/prayer-times/week",
    validate(prayerTimeV2ValidationSchemas.scope)
  )
  async week(req: Request, res: Response) {
    return this.respondWithPeriod(req, res, PrayerTimePeriods.WEEKLY, "week");
  }

  @httpGet(
    "/:districtId/prayer-times/month",
    validate(prayerTimeV2ValidationSchemas.scope)
  )
  async month(req: Request, res: Response) {
    return this.respondWithPeriod(req, res, PrayerTimePeriods.MONTHLY, "month");
  }

  @httpGet(
    "/:districtId/prayer-times/year",
    validate(prayerTimeV2ValidationSchemas.scope)
  )
  async year(req: Request, res: Response) {
    return this.respondWithPeriod(req, res, PrayerTimePeriods.YEARLY, "year");
  }

  @httpGet(
    "/:districtId/prayer-times",
    validate(prayerTimeV2ValidationSchemas.range)
  )
  async range(req: Request, res: Response) {
    const lang = resolveLanguage(req);
    const { districtId } = req.params;

    const location = await this.buildLocation(districtId, lang);
    if (!location) return res.notFound(MESSAGES.ENDPOINT.DISTRICT_NOT_FOUND);

    const from = new Date(req.query.from as string);
    const to = new Date(req.query.to as string);
    const page = parseInt(req.query.page as string) || null;
    const limit = parseInt(req.query.limit as string) || null;
    const skip = page && limit ? (page - 1) * limit : undefined;

    const records = await this.prayerService.getRawPrayerTimesBetweenDates(
      districtId,
      from,
      to,
      skip,
      limit || undefined
    );

    const meta: any = { lang, count: records.length };
    if (page && limit) {
      const total = await this.prayerService.countPrayerTimesBetweenDates(
        districtId,
        from,
        to
      );
      meta.pagination = {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      };
    }

    res.success(
      {
        location,
        period: PrayerTimePeriods.RANGE,
        range: { from, to },
        times: records.map((r) => transformPrayerTime(r, lang)),
      },
      MESSAGES.ENDPOINT.PRAYER_TIMES_RANGE_FETCHED,
      200,
      meta
    );
  }

  // ---- helpers ----
  private async buildLocation(districtId: string, lang: Languages) {
    const district = await this.locationService.districtWithParents(
      districtId
    );
    if (!district) return null;
    return {
      district: transformDistrict(district, lang),
      state: (district as any).state_id
        ? transformState((district as any).state_id, lang)
        : null,
      country: (district as any).country_id
        ? transformCountry((district as any).country_id, lang)
        : null,
    };
  }

  private async respondWithPeriod(
    req: Request,
    res: Response,
    period: Exclude<PrayerTimePeriods, PrayerTimePeriods.RANGE>,
    scope: string
  ) {
    const lang = resolveLanguage(req);
    const { districtId } = req.params;

    const location = await this.buildLocation(districtId, lang);
    if (!location) return res.notFound(MESSAGES.ENDPOINT.DISTRICT_NOT_FOUND);

    const range = resolveRange({ period }, location.district?.timezone || DEFAULT_TZ);
    const startDate = dayToDate(range.from);
    const endDate = dayToDate(range.to);
    const records = await this.prayerService.getRawPrayerTimesBetweenDates(
      districtId,
      startDate,
      endDate
    );

    res.success(
      {
        location,
        period: scope,
        range: { from: startDate, to: endDate },
        times: records.map((r) => transformPrayerTime(r, lang)),
      },
      MESSAGES.ENDPOINT.PRAYER_TIMES_FETCHED,
      200,
      { lang, count: records.length }
    );
  }
}
