import type { Request } from "express";
import { AppError } from "./error";

export function extractTokenFromRequest(req: Request): string {
  const authHeader = req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer "))
    throw AppError.badRequest("Invalid Authorization Header");

  const token = authHeader.slice(7);
  if (!token) throw AppError.badRequest("Invalid Authorization Header");

  return token;
}
