import type { NextFunction, Request, Response } from "express";
import { HttpError } from "src/common/error";

export const errorHandler = (
  err: HttpError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err);
  res.status(err.status || 500).json({
    status: err.status,
    message: err.message || "Internal Server Error",
  });
};
