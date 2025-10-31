import express, { Router } from "express";
import { authCtrl } from "./auth/auth.controller";
import { favLocCtrl } from "./favorite-location/favorite-location.controller";
import { locTypeCtrl } from "./location-type/location-type.controller";
import { locCtrl } from "./location/location.controller";
import {} from "./location/location.model";
import { authHandler } from "./middlewares/authHandler";
import { errorHandler } from "./middlewares/errorHandler";
import { userCtrl } from "./user/user.controller";

const app: express.Application = express();

app.use(express.json());

const router = Router();

const authRoutes = Router();
authRoutes.post("/login", authCtrl.login.bind(authCtrl));
authRoutes.post("/refresh-tokens", authCtrl.refreshTokens.bind(authCtrl));
authRoutes.post(
  "/request-reset-password",
  authCtrl.requestResetPassword.bind(authCtrl)
);
authRoutes.post("/reset-password", authCtrl.resetPassword.bind(authCtrl));
authRoutes.post("/update-password", userCtrl.updatePassword.bind(userCtrl));

const userRoutes = Router();
userRoutes.get("/:id", userCtrl.getUser.bind(userCtrl));
userRoutes.post("/", userCtrl.createUser.bind(userCtrl));

const userLocRoutes = Router();
userLocRoutes.post("/", authHandler, userCtrl.updateLocation.bind(userCtrl));

const locTypeRoutes = Router();
// TODO: Only authorized user can call this API
locTypeRoutes.post("/", locTypeCtrl.addLocationType.bind(locTypeCtrl));

const locRoutes = Router();
locRoutes.get("/", locCtrl.search.bind(locCtrl));
locRoutes.post("/", locCtrl.addLocation.bind(locCtrl));

const favLocRoutes = Router();
favLocRoutes.get(
  "/",
  authHandler,
  favLocCtrl.getFavoriteLocations.bind(favLocCtrl)
);
favLocRoutes.post(
  "/",
  authHandler,
  favLocCtrl.addFavoriteLocation.bind(favLocCtrl)
);
favLocRoutes.delete(
  "/:locationId",
  authHandler,
  favLocCtrl.removeFavoriteLocation.bind(favLocCtrl)
);

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/user-locations", userLocRoutes);
router.use("/locations", locRoutes);
router.use("/location-types", locTypeRoutes);
router.use("/favorite-locations", favLocRoutes);

app.use("/api/v1", router);
app.use(errorHandler);

export default app;
