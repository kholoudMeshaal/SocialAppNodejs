import { config } from "dotenv";
import { resolve } from "node:path";

const NODE_ENV = process.env.NODE_ENV || "development";

const envFiles: Record<string, string> = {
  development: ".env.development",
  production: ".env.production",
};

// بنستخدم process.cwd() لأن فولدر dist مش فيه ملفات الـ env
const result = config({
  path: resolve(process.cwd(), "src/config", envFiles[NODE_ENV] ?? ".env.development"),
});
if (result.error) console.error("❌ ENV not loaded:", result.error.message);

// لو متغير ناقص، السيرفر يقع بوضوح بدل ما يطلع undefined في مكان بعيد
const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env variable: ${name}`);
  return value;
};

export const PORT = Number(process.env.PORT) || 3000;
export const MONGO_URL = required("MONGO_URL");
export const REDIS_URL = required("REDIS_URL");
export const JWT_ACCESS_SECRET = required("JWT_ACCESS_SECRET");
export const JWT_REFRESH_SECRET = required("JWT_REFRESH_SECRET");
export const ENC_KEY = required("ENC_KEY"); // 32 حرف بالظبط
export const EMAIL_USER = required("EMAIL_USER");
export const EMAIL_PASS = required("EMAIL_PASS");