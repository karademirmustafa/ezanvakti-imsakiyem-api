import * as Joi from "joi";
import { Languages, LocationTypes } from "../../constants/enums";
import { MESSAGES } from "../../constants/messages.constants";

const langQuery = Joi.object({
  lang: Joi.string()
    .valid(...Object.values(Languages))
    .optional()
    .messages({ "any.only": MESSAGES.VALIDATION.INVALID_VALUE }),
});

const requiredId = (label: string) =>
  Joi.string()
    .required()
    .messages({
      "string.base": MESSAGES.VALIDATION.STRING_BASE,
      "any.required": MESSAGES.VALIDATION.REQUIRED,
    });

export const locationV2ValidationSchemas = {
  langQuery: { query: langQuery },

  countryId: { params: Joi.object({ countryId: requiredId("countryId") }) },
  stateId: { params: Joi.object({ stateId: requiredId("stateId") }) },
  districtId: { params: Joi.object({ districtId: requiredId("districtId") }) },

  search: {
    query: langQuery.keys({
      q: Joi.string().required().min(1).max(50).messages({
        "string.base": MESSAGES.VALIDATION.STRING_BASE,
        "string.empty": MESSAGES.VALIDATION.STRING_EMPTY,
        "string.min": MESSAGES.VALIDATION.STRING_MIN,
        "string.max": MESSAGES.VALIDATION.STRING_MAX,
        "any.required": MESSAGES.VALIDATION.REQUIRED,
      }),
      type: Joi.string()
        .valid(...Object.values(LocationTypes))
        .required()
        .messages({
          "any.only": MESSAGES.VALIDATION.INVALID_VALUE,
          "any.required": MESSAGES.VALIDATION.REQUIRED,
        }),
    }),
  },
};
