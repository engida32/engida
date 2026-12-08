import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { absoluteUrl, allowIndexing, canonicalUrl } from "@/lib/site";

export type ArticleMetaInput = {
  publishedTime: string;
  modifiedTime: string;
  authors: string[];
  section?: string;
  tags?: string[];
};

export type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  absoluteTitle?: boolean;
  article?: ArticleMetaInput;
};

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  absoluteTitle = false,
  article,
}: PageMetaInput): Metadata {
  const canonical = canonicalUrl(path);
  const image = absoluteUrl(profile.images.og);
  const openGraph = {
    title,
    description,
    url: canonical,
    siteName: profile.name,
    locale: "en",
    type,
    images: [
      {
        url: image,
        width: profile.imageSize.ogWidth,
        height: profile.imageSize.ogHeight,
        alt: profile.ogAlt,
      },
    ],
    ...(type === "article" && article
      ? {
          publishedTime: article.publishedTime,
          modifiedTime: article.modifiedTime,
          authors: article.authors,
          ...(article.section ? { section: article.section } : {}),
          ...(article.tags ? { tags: article.tags } : {}),
        }
      : {}),
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt: profile.ogAlt }],
      creator: "@morganfreak32",
      site: "@morganfreak32",
    },
    robots: allowIndexing()
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}
