import { Request, Response, NextFunction } from "express";
import { MESSAGES } from "../constants/messages.constants";
import { ValidationError, NotFoundError } from "../errors";
import { V2Error } from "../errors/v2.error";
import { logger, getLogData } from "../utils/logger.util";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.locals.compactV2 && (err instanceof V2Error || err instanceof ValidationError)) {
    const status = err instanceof V2Error ? err.status : 400;
    const error = err instanceof V2Error
      ? { code: err.code, message: err.message, details: err.details }
      : { code: "VALIDATION_ERROR", message: MESSAGES.ERROR.VALIDATION_FAILED, details: { errors: err.errors } };
    res.setHeader("Cache-Control", "no-store");
    res.status(status).json({ success: false, error, meta: { version: "2" } });
    return;
  }
  const statusCode = err.statusCode || 500;
  const message = err.message || MESSAGES.ERROR.INTERNAL_SERVER_ERROR;
  const stackTrace =
    process.env.NODE_ENV === "development"
      ? err.stack || MESSAGES.ERROR.NOT_DETAIL
      : MESSAGES.ERROR.NOT_DETAIL;

  const logData = getLogData(req, res);
  logger.error("Error Handled", {
    ...logData,
    error: {
      name: err.name,
      stack: err.stack,
      message,
    },
  });

  if (err instanceof ValidationError) {
    return res.validationError(err.errors, err.message);
  }

  if (err instanceof NotFoundError) {
    return res.notFound(err.message);
  }

  res.error(message, statusCode, stackTrace);
}
