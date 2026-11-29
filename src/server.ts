import app from "./app";
import env from "./config/env";
import { initDB } from "./config/db";

const main = async () => {
initDB();



 if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    app.listen(env.port || 5000, () => {
      console.log(`Server running on port ${env.port || 5000}`);
    });
  }
}

main();

export default app;