import { drizzle } from "drizzle-orm/postgres-js";
import { env } from "@/configs/env";

export const database = drizzle(env.DATABASE_URL, { casing: "snake_case" });
