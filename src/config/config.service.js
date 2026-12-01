import { config } from "dotenv";
import { resolve } from "node:path";

const NODE_ENV = process.env.NODE_ENV || "development";

const envPath = {
  development: ".env.development",
  production: ".env.production",
};

const envFile = resolve(import.meta.dirname, envPath[NODE_ENV]);
const result = config({ path: envFile });

console.log("ENV file:", envFile);
if (result.error) console.error(" ENV not loaded:", result.error.message);

export const PORT = process.env.PORT;
export const MONGO_URL = process.env.MONGO_URL;
export const REDIS_URL = process.env.REDIS_URL;
export const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
export const ENC_KEY = process.env.ENC_KEY;
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;