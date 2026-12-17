import * as Joi from "joi";
import { Languages } from "../../constants/enums";
import { MESSAGES } from "../../constants/messages.constants";
import { MAX_RANGE_DAYS, resolveRange } from "../../utils/v2-dates.util";
import { V2Error } from "../../errors/v2.error";

const langField = Joi.string()
  .valid(...Object.values(Languages))
  .optional()
  .messages({ "any.only": MESSAGES.VALIDATION.INVALID_VALUE });

const districtIdParam = Joi.object({
  districtId: Joi.string().required().messages({
    "string.base": MESSAGES.VALIDATION.STRING_BASE,
    "any.required": MESSAGES.VALIDATION.REQUIRED,
  }),
});

export const prayerTimeV2ValidationSchemas = {
  // today / week / month / year kısayolları: sadece districtId + lang
  scope: {
    params: districtIdParam,
    query: Joi.object({ lang: langField }),
  },

  // tarih aralığı: from & to zorunlu, sayfalama opsiyonel
  range: {
    params: districtIdParam,
    query: Joi.object({
      from: Joi.string().required().messages({ "any.required": MESSAGES.VALIDATION.REQUIRED }),
      to: Joi.string().required().messages({ "any.required": MESSAGES.VALIDATION.REQUIRED }),
      page: Joi.number().integer().min(1).optional().messages({
        "number.base": "Sayfa numarası bir sayı olmalıdır.",
        "number.min": "Sayfa numarası en az 1 olmalıdır.",
      }),
      limit: Joi.number().integer().min(1).max(MAX_RANGE_DAYS).optional().messages({
        "number.base": "Limit bir sayı olmalıdır.",
        "number.min": "Limit en az 1 olmalıdır.",
        "number.max": "Limit en fazla 366 olabilir.",
      }),
      lang: langField,
    }).and("page", "limit").custom((value, helpers) => {
      try {
        resolveRange(value, "UTC");
        return value;
      } catch (err) {
        if (err instanceof V2Error) return helpers.message({ custom: err.message });
        throw err;
      }
    }),
  },
};
