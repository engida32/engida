import type { MetadataRoute } from "next";
import { caseStudies } from "@/content/case-studies";
import { siteMeta } from "@/content/site-meta";
import { absoluteUrl, allowIndexing } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing()) return [];
  const lastModified = new Date(`${siteMeta.contentUpdated}T00:00:00.000Z`);
  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/about/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/cv/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...caseStudies.map((study) => ({
      url: absoluteUrl(`/work/${study.slug}/`),
      lastModified: new Date(study.dates.modified),
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
