export interface HttpError extends Error {
  status?: number;
}

export class AppError extends Error implements HttpError {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this);
  }

  static badRequest(message: string): AppError {
    return new AppError(message, 400);
  }

  static unauthorized(message: string): AppError {
    return new AppError(message, 401);
  }

  static forbidden(message: string): AppError {
    return new AppError(message, 403);
  }

  static notFound(message: string): AppError {
    return new AppError(message, 404);
  }

  static internal(message?: string): AppError {
    return new AppError(message || "Internal Server Error", 500);
  }
}
