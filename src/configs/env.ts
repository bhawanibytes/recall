import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    BETTER_AUTH_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_SENDER: z.string().min(1),
    GEMINI_API_KEY: z.string().min(1),
    QDRANT_URL: z.url(),
    QDRANT_API_KEY: z.string().optional(),
    REDIS_URL: z.url(),
    S3_ENDPOINT: z.url(),
    S3_REGION: z.string().min(1),
    S3_BUCKET: z.string().min(1),
    S3_ACCESS_KEY_ID: z.string().min(1),
    S3_SECRET_ACCESS_KEY: z.string().min(1),
  },
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
  // Lets Render build the app before the secrets are set
  skipValidation: process.env.SKIP_ENV_VALIDATION === "1",
});
