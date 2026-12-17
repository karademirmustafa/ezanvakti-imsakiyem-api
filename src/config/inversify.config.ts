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

// Repositories
container.bind(CountryRepository).toSelf();
container.bind(StateRepository).toSelf();
container.bind(DistrictRepository).toSelf();
container.bind(PrayerTimeRepository).toSelf();
container.bind(LogRepository).toSelf();
container.bind(LocationV2Repository).toSelf();

// Services
container.bind(LocationService).toSelf();
container.bind(PrayerService).toSelf();
container.bind(LogService).toSelf();
container.bind(V2Service).toSelf();

// Controllers
container.bind(LocationController).toSelf();
container.bind(PrayerTimeController).toSelf();

// Controllers (v2)
container.bind(LocationV2Controller).toSelf();
container.bind(PrayerTimeV2Controller).toSelf();
container.bind(V2LocationController).toSelf();
container.bind(V2TimesController).toSelf();


// Workers
container.bind(LogWorker).toSelf();
