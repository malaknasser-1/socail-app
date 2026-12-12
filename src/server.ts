import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import http from "http";
import { createApp } from "./app";
import { env } from "./lib/config/env";
import { connectDB } from "./lib/db/connection";
import { initSocket } from "./socket";

const bootstrap = async () => {
  await connectDB();
  const app = await createApp();
  const httpServer = http.createServer(app);
  initSocket(httpServer);
  httpServer.listen(env.port, () => console.log(`Server running on http://localhost:${env.port}`));
};

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});