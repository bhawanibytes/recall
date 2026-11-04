import { defineConfig } from "drizzle-kit";
import { env } from "@/configs/env";

export default defineConfig({
  dialect: "postgresql",
  schema: "src/modules/**/*-tables.ts",
  out: "migrations",
  casing: "snake_case",
  dbCredentials: { url: env.DATABASE_URL },
});
