import type { NextFunction, Request, Response } from "express";
import { ILocationTypeService, locTypeSvc } from "./location-type.service";

export class LocationTypeController {
  constructor(private readonly locTypeSvc: ILocationTypeService) {}

  async addLocationType(req: Request, res: Response, next: NextFunction) {
    try {
      const { name } = req.body;
      const newLocationType = await this.locTypeSvc.addLocationType(name);
      res.status(201).json(newLocationType);
    } catch (error) {
      next(error);
    }
  }
}

export const locTypeCtrl = new LocationTypeController(locTypeSvc);
