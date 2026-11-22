import type { MetadataRoute } from "next";
import { cases } from "@/fixtures/cases";
import { flags } from "@/fixtures/flags";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/app/", "/app/exceptions/", "/app/cases/", "/app/regulations/", "/app/readiness/", "/app/audit/", "/login/", "/signup/", ...flags.map((f) => `/app/exceptions/${f.id}/`), ...cases.map((c) => `/app/cases/${c.id}/`)];
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly", priority: p === "/" ? 1 : p.split("/").length > 4 ? 0.3 : 0.6 }));
}
