import { Request, Response, NextFunction } from "express";
import { MESSAGES } from "../constants/messages.constants";
import { ValidationError, NotFoundError } from "../errors";
import { V2Error } from "../errors/v2.error";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  res.locals.requestError = err;
  if (res.headersSent) return next(new Error(MESSAGES.ERROR.INTERNAL_SERVER_ERROR));
  if (!res.error) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      code: status,
      message: status < 500 ? MESSAGES.ERROR.VALIDATION_FAILED : MESSAGES.ERROR.INTERNAL_SERVER_ERROR,
    });
    return;
  }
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

  if (err instanceof ValidationError) {
    return res.validationError(err.errors, err.message);
  }

  if (err instanceof NotFoundError) {
    return res.notFound(err.message);
  }

  res.error(message, statusCode, stackTrace);
}
