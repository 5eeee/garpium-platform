import type { Metadata } from "next";
import { getBaseUrl } from "@/lib/utils";

const SITE_NAME = "GARPIUM";
const DEFAULT_OG_IMAGE = "/og-default.svg";

type BuildSeoOptions = {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  image?: string | null;
  publishedTime?: string;
  modifiedTime?: string;
  canonical?: string | null;
};

export function absoluteUrl(path = "/") {
  const base = getBaseUrl().replace(/\/$/, "");
  if (/^https?:\/\//.test(path)) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildSeoMetadata({
  title,
  description,
  path = "/",
  type = "website",
  image,
  publishedTime,
  modifiedTime,
  canonical,
}: BuildSeoOptions): Metadata {
  const url = canonical ?? absoluteUrl(path);
  const ogImage = image ?? DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type,
      locale: "ru_RU",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function organizationJsonLd() {
  const baseUrl = absoluteUrl("/");

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: baseUrl,
    logo: absoluteUrl("/favicon.ico"),
    sameAs: [],
  };
}

export function websiteJsonLd() {
  const baseUrl = absoluteUrl("/");

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}blog?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}
