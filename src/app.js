import express from "express";
import { loadUser } from "./auth.js";
import { createStore } from "./store.js";
import { siteRoutes } from "./routes/site.js";
import { adminRoutes } from "./routes/admin.js";
import { apiRoutes } from "./routes/api.js";
import { notFoundPage } from "./views.js";

// 每次啟動都從種子資料開始，重開就會回到原樣
export function createApp() {
  const app = express();
  const store = createStore();

  app.disable("x-powered-by");
  app.use(express.urlencoded({ extended: false, limit: "50kb" }));
  app.use(express.json({ limit: "50kb" }));
  app.use(loadUser(store));

  app.use("/", siteRoutes(store));
  app.use("/admin", adminRoutes(store));
  app.use("/api", apiRoutes(store));

  app.use((req, res) => {
    res.status(404).send(notFoundPage({ user: req.user }));
  });

  return app;
}
