import { Container } from 'inversify';
import { 
  CountryRepository,
  StateRepository,
  DistrictRepository,
  PrayerTimeRepository,
  LogRepository
} from '../repositories';

import { 
  LocationService,
  PrayerService,
  LogService
} from '../services';

import {
  LocationController,
  PrayerTimeController
} from '../controllers';
import {
  LocationV2Controller,
  V2LocationController,
  V2TimesController,
  PrayerTimeV2Controller
} from '../controllers/v2';
import { LocationV2Repository } from '../repositories/location-v2.repository';
import { V2Service } from '../services/v2.service';
import { LogWorker } from '../workers/log.worker';


export const container = new Container();

container.bind(CountryRepository).toSelf();
container.bind(StateRepository).toSelf();
container.bind(DistrictRepository).toSelf();
container.bind(PrayerTimeRepository).toSelf();
container.bind(LogRepository).toSelf();
container.bind(LocationV2Repository).toSelf();

container.bind(LocationService).toSelf();
container.bind(PrayerService).toSelf();
container.bind(LogService).toSelf();
container.bind(V2Service).toSelf();

container.bind(LocationController).toSelf();
container.bind(PrayerTimeController).toSelf();

container.bind(LocationV2Controller).toSelf();
container.bind(PrayerTimeV2Controller).toSelf();
container.bind(V2LocationController).toSelf();
container.bind(V2TimesController).toSelf();


container.bind(LogWorker).toSelf();
