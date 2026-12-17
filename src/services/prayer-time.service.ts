import { injectable, inject } from "inversify";
import { PrayerTimeRepository } from "../repositories/prayer-time.repository";
import { adjustDateToTimezone } from "../utils/date.util";

@injectable()
export class PrayerService {
  constructor(
    @inject(PrayerTimeRepository)
    private prayerTimeRepo: PrayerTimeRepository
  ) {}




  
async getPrayerTimesBetweenDates(
  districtId: string,
  startDate: Date,
  endDate: Date,
  skip?: number,
  limit?: number
): Promise<any[]> {
  const adjustedStartDate = adjustDateToTimezone(startDate);
  const adjustedEndDate = adjustDateToTimezone(endDate, "Europe/Istanbul", true);

  return this.prayerTimeRepo.findBetweenDates(
    districtId,
    adjustedStartDate,
    adjustedEndDate,
    skip,
    limit
  );
}

  async countPrayerTimesBetweenDates(
    districtId: string,
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const adjustedStartDate = adjustDateToTimezone(startDate);
    const adjustedEndDate = adjustDateToTimezone(endDate, "Europe/Istanbul", true);

    return this.prayerTimeRepo.countBetweenDates(
      districtId,
      adjustedStartDate,
      adjustedEndDate
    );
  }

  async getRawPrayerTimesBetweenDates(
    districtId: string,
    startDate: Date,
    endDate: Date,
    skip?: number,
    limit?: number
  ): Promise<any[]> {
    const adjustedStartDate = adjustDateToTimezone(startDate);
    const adjustedEndDate = adjustDateToTimezone(
      endDate,
      "Europe/Istanbul",
      true
    );

    return this.prayerTimeRepo.findRawBetweenDates(
      districtId,
      adjustedStartDate,
      adjustedEndDate,
      skip,
      limit
    );
  }


}
