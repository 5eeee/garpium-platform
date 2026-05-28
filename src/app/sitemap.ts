import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/utils";
import {
  getPublishedArticles,
  getPublishedCases,
  getPublishedServices,
} from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const [services, cases, blog, news] = await Promise.all([
    getPublishedServices(),
    getPublishedCases(),
    getPublishedArticles("BLOG"),
    getPublishedArticles("NEWS"),
  ]);

  const staticRoutes = [
    "",
    "/services",
    "/cases",
    "/blog",
    "/news",
    "/contacts",
    "/privacy",
    "/terms",
    "/consent",
    "/cookies",
  ].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    }));

  const serviceRoutes = services.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: service.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const caseRoutes = cases.map((caseItem) => ({
    url: `${baseUrl}/cases/${caseItem.slug}`,
    lastModified: caseItem.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const articleRoutes = [...blog, ...news].map((article) => ({
    url: `${baseUrl}/${article.kind === "BLOG" ? "blog" : "news"}/${article.slug}`,
    lastModified: article.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...serviceRoutes, ...caseRoutes, ...articleRoutes];
}
