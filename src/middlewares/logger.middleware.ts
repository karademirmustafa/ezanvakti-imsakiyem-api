import { Request, Response, NextFunction } from "express";
import { logger, getLogData } from "../utils/logger.util";

const requestLoggingMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  req.startTime = Date.now();
  const record = (status: number) => {
    const logData = getLogData(req, res, status);
    if (status >= 400) {
      logger.error("Request Failed", logData);
    } else {
      logger.info("Request Logged", logData);
    }
  };
  const onClose = () => {
    res.removeListener("finish", onFinish);
    record(499);
  };
  const onFinish = () => {
    res.removeListener("close", onClose);
    record(res.statusCode);
  };
  res.once("close", onClose);
  res.once("finish", onFinish);

  next();
};

export { requestLoggingMiddleware };
