import type { MetadataRoute } from "next";
import { appEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = appEnv.siteUrl.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/layanan", "/portofolio", "/artikel", "/konsultasi", "/ai"],
        disallow: [
          "/admin",
          "/admin/",
          "/studio",
          "/studio/",
          "/client",
          "/client/",
          "/login",
          "/lupa-password",
          "/reset-password",
          "/ganti-password",
          "/deal/",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
