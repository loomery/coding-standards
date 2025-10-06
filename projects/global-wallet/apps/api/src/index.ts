import Fastify from "fastify";
import { buildApp } from "./server";

const app = Fastify();
buildApp(app);

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? "0.0.0.0";

app
  .listen({ port, host })
  .then(addr => {
    console.log(`API listening on ${addr}`);
  })
  .catch(err => {
    console.error("Failed to start API:", err);
    process.exit(1);
  });
