import app from "./app";
import env from "./config/env";
import { initDB } from "./config/db";

const main = async () => {
  await initDB();

  app.listen(env.port, () => {
    console.log(`The Express server is running on the port ${env.port}`);
  });
};

if (!process.env.VERCEL) {
  main();
}

export default app;