import dotenv from 'dotenv';
import path from "path";

dotenv.config({
    path: path.join(process.cwd(), '.env')
})

const env = {
    port: process.env.PORT,
    connection_string: process.env.DATABASE_URL as string,
}

export default env;