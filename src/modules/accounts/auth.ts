import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins";
import { env } from "@/configs/env";
import { database } from "@/libs/database";
import { sendEmail } from "@/libs/email";
import { moveQuestions } from "@/modules/chat/move-questions";
import { moveFiles } from "@/modules/files/move-files";
import * as accountTables from "./account-tables";

const ONE_HOUR_IN_SECONDS = 60 * 60;

export const auth = betterAuth({
  appName: "Recall",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(database, {
    provider: "pg",
    schema: accountTables,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: ({ user, url }) =>
      sendEmail({
        to: user.email,
        subject: "Choose a new password for Recall",
        text: `Open this link to choose a new password:\n${url}\n\nIf you didn't ask for it, ignore this email.`,
      }),
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }) =>
      sendEmail({
        to: user.email,
        subject: "Confirm your email address for Recall",
        text: `Open this link to confirm your email address:\n${url}`,
      }),
  },

  // Render is behind Cloudflare, which puts the visitor's real address here
  advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },

  // For each internet address. Better Auth uses this only in production
  rateLimit: {
    customRules: {
      "/sign-in/anonymous": { window: ONE_HOUR_IN_SECONDS, max: 20 },
      "/sign-up/email": { window: ONE_HOUR_IN_SECONDS, max: 5 },
      "/request-password-reset": { window: ONE_HOUR_IN_SECONDS, max: 5 },
    },
  },

  plugins: [
    // Lets visitors try the app without an account
    anonymous({
      async onLinkAccount({ anonymousUser, newUser }) {
        await moveFiles(anonymousUser.user.id, newUser.user.id);
        await moveQuestions(anonymousUser.user.id, newUser.user.id);
      },
    }),
    // Has to be the last plugin
    nextCookies(),
  ],
});
