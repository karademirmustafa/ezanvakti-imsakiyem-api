import mongoose, { Schema, Document } from "mongoose";
import { LocationTypes, PrayerTimePeriods } from "../constants/enums";

export interface ILog extends Document {
  timestamp: Date;
  logVersion?: number;
  requestId?: string;
  method?: string;
  url?: string;
  locationType?: LocationTypes | "unknown";
  prayerPeriod?: PrayerTimePeriods | "unknown";
  responseCode?: number;
  responseTime?: number;
  cacheStatus?: string;
  retryAfter?: string;
  rateLimitScope?: string;
  contentLength?: string;
  level: string;
  message: string;
  error?: {
    name?: string;
    message?: string;
  };
}

const logSchema: Schema = new Schema(
  {
    timestamp: { type: Date, required: true },
    logVersion: { type: Number },
    requestId: { type: String },
    method: { type: String },
    url: { type: String },
    locationType: { type: String, enum: [...Object.values(LocationTypes), "unknown"] },
    prayerPeriod: { type: String, enum: [...Object.values(PrayerTimePeriods), "unknown"] },
    responseCode: { type: Number },
    responseTime: { type: Number },
    cacheStatus: { type: String },
    retryAfter: { type: String },
    rateLimitScope: { type: String },
    contentLength: { type: String },
    level: { type: String, required: true },
    message: { type: String, required: true },
    error: {
      name: { type: String },
      message: { type: String },
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  }
);

logSchema.index({ timestamp: 1 }, { name: "logs_expire_14d", expireAfterSeconds: 14 * 86400 });

export default mongoose.model<ILog>("Log", logSchema);
