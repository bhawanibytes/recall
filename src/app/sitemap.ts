import type { MetadataRoute } from "next";
import { env } from "@/configs/env";

/** The pages that search engines should show. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: env.BETTER_AUTH_URL },
    { url: `${env.BETTER_AUTH_URL}/sign-in` },
    { url: `${env.BETTER_AUTH_URL}/sign-up` },
  ];
}
