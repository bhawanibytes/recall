import type { MetadataRoute } from "next";
import { env } from "@/configs/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${env.BETTER_AUTH_URL}/sitemap.xml`,
  };
}
