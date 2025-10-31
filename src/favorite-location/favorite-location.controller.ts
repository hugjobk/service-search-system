import type { NextFunction, Request, Response } from "express";
import {
  favLocSvc,
  IFavoriteLocationService,
} from "./favorite-location.service";

export class FavoriteLocationController {
  constructor(private readonly favLocSvc: IFavoriteLocationService) {}

  async addFavoriteLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req["userId"];
      const { locationId } = req.body;
      const newFavoriteLocation = await this.favLocSvc.addFavoriteLocation(
        userId,
        locationId
      );
      res.status(200).json(newFavoriteLocation);
    } catch (error) {
      next(error);
    }
  }

  async removeFavoriteLocation(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req["userId"];
      const locationId = Number(req.params.locationId);
      await this.favLocSvc.removeFavoriteLocation(userId, locationId);
      res.status(200).json("Favorite location removed");
    } catch (error) {
      next(error);
    }
  }

  async getFavoriteLocations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req["userId"];
      const locations = await this.favLocSvc.getFavoriteLocations(userId);
      res.status(200).json(locations);
    } catch (error) {
      next(error);
    }
  }
}

export const favLocCtrl = new FavoriteLocationController(favLocSvc);
