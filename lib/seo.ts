import type { Metadata } from "next";

/** Keeps meta descriptions inside what search results show. */
export function clip(text: string, max = 155) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length).replace(/[,;:.\s]+$/, "")}…`;
}

export function ogImage(title: string) {
  return `/api/og?title=${encodeURIComponent(title.slice(0, 90))}`;
}

type PageMeta = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  alternates?: Metadata["alternates"];
};

/** One place for per-page metadata so canonical, Open Graph and Twitter always agree. */
export function pageMetadata({ title, description, path, image, type = "website", publishedTime, modifiedTime, tags, alternates }: PageMeta): Metadata {
  const summary = clip(description);
  const picture = image || ogImage(title);
  return {
    title,
    description: summary,
    alternates: { canonical: path, ...alternates },
    openGraph: {
      type, title, description: summary, url: path, images: [{ url: picture, width: 1200, height: 630, alt: title }],
      ...(type === "article" ? { publishedTime, modifiedTime, tags } : {}),
    },
    twitter: { card: "summary_large_image", title, description: summary, images: [picture] },
  };
}
