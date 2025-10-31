import "tsconfig-paths/register";

import app from "./app";
import { config } from "./config/config";

// async function sync() {
//   await User.sync();
//   await LocationType.sync();
//   await Location.sync();
//   await FavoriteLocation.sync();
// }
// sync();

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});
