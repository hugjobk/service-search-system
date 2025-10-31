import type { NextFunction, Request, Response } from "express";
import { ILocationService, locSvc } from "./location.service";

export class LocationController {
  constructor(private readonly locSvc: ILocationService) {}

  async addLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const { typeId, name, lng, lat } = req.body;
      const newLocation = await this.locSvc.addLocation(typeId, name, lng, lat);
      res.status(201).json(newLocation);
    } catch (error) {
      next(error);
    }
  }

  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const { lng, lat, radius, typeId, name } = req.query;
      const locations = await this.locSvc.search(
        Number(lng),
        Number(lat),
        Number(radius),
        typeId ? Number(typeId) : undefined,
        name ? String(name) : undefined
      );
      res.status(200).json(locations);
    } catch (error) {
      next(error);
    }
  }
}

export const locCtrl = new LocationController(locSvc);
