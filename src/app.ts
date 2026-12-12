import express from "express";
import cors from "cors";
import helmet from "helmet";
import router from "./route";
import { mountGraphQL } from "./graphql";
import { errorHandler, notFound } from "./pkg/middleware/error.middleware";

export const createApp = async () => {
  const app = express();

  await mountGraphQL(app);

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/v1", router);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};