import { Pool } from "pg";
import env from "./env";

export const pool = new Pool({
  connectionString: env.connection_string,
});

export const initDB = async () => {
    try {
        await pool.query("SELECT NOW()");
        console.log("Database Connected Successfully!");
    } catch (error) {
        console.log(error);
        
    }
}