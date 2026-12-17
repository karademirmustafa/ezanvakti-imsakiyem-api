import { BaseRepository } from './base.repository';
import District, { IDistrict } from '../models/district.model';

export class DistrictRepository extends BaseRepository<IDistrict> {
  constructor() {
    super(District);
  }

  nearest(lat: number, lon: number, radiusKm: number, limit: number): Promise<any[]> {
    return this.model.aggregate([
      {
        $geoNear: {
          near: { type: "Point", coordinates: [lon, lat] },
          distanceField: "dist_m",
          maxDistance: radiusKm * 1000,
          spherical: true,
          key: "location",
        },
      },
      { $limit: limit },
    ]);
  }

  async searchByName(query: string) {
    return this.model.find({
      $text: { $search: query }
    }, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .lean();
  }
  async findByState(stateId: string) {
    return this.model.find({ state_id: stateId }).sort({ name: 1 }).lean();
  }

  // v2: ilçeyi state + country hiyerarşisiyle birlikte getirir.
  async findByIdWithHierarchy(districtId: string) {
    return this.model
      .findById(districtId)
      .setOptions({ v2: true })
      .populate({
        path: "state_id",
        options: { v2: true },
        select: "-createdAt -updatedAt -created_at -updated_at",
      })
      .populate({
        path: "country_id",
        options: { v2: true },
        select: "-createdAt -updatedAt -created_at -updated_at",
      })
      .lean();
  }

}
