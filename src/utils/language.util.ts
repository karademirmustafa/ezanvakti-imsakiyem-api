import { Request } from "express";
import { Languages } from "../constants/enums";

/**
 * İstekten dil tercihini çözer.
 * Öncelik: ?lang query → Accept-Language header → varsayılan (tr).
 * Desteklenmeyen değerler varsayılana düşer.
 */
export const resolveLanguage = (req: Request): Languages => {
  const fromQuery = typeof req.query.lang === "string" ? req.query.lang.toLowerCase() : undefined;
  if (fromQuery && isSupportedLanguage(fromQuery)) {
    return fromQuery as Languages;
  }

  const fromHeader = req.headers["accept-language"]
    ?.split(",")[0]
    ?.trim()
    .slice(0, 2)
    .toLowerCase();
  if (fromHeader && isSupportedLanguage(fromHeader)) {
    return fromHeader as Languages;
  }

  return Languages.TR;
};

export const isSupportedLanguage = (value: string): boolean =>
  Object.values(Languages).includes(value as Languages);
