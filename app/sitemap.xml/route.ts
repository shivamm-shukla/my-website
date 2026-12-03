import { getSiteContent, isPreview, siteUrl } from "@/lib/content/repository";

// A route handler (like /rss.xml) instead of app/sitemap.ts: the metadata-route version was
// cached at deploy time and revalidatePath() could not refresh it, so new posts stayed
// missing for hours. This one is rendered per request and only cached at the edge for a minute.
export const dynamic = "force-dynamic";

type Entry = { path: string; lastModified: Date; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number };

function validDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function newestDate(values: Array<string | undefined>, fallback: Date) {
  const dates = values.map(validDate).filter((date): date is Date => Boolean(date));
  return dates.length ? new Date(Math.max(...dates.map((date) => date.getTime()))) : fallback;
}

function xml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char] || char);
}

async function entries(): Promise<Entry[]> {
  const content = await getSiteContent();
  const deployDate = validDate(process.env.VERCEL_GIT_COMMIT_TIMESTAMP) || new Date();
  const staticDate = validDate(content.updatedAt) || deployDate;
  const projectDates = content.projects.map((project) => project.updatedAt);
  const articles = content.articles.filter((article) => !article.isDemo);
  const articleDates = articles.flatMap((article) => [article.updatedAt, article.publishedAt]);
  const postDates = content.posts.filter((post) => !post.isDemo).map((post) => post.createdAt);
  return [
    { path: "/", lastModified: newestDate([content.updatedAt, ...projectDates, ...articleDates, ...postDates], deployDate), changeFrequency: "weekly", priority: 1 },
    { path: "/about", lastModified: staticDate, changeFrequency: "monthly", priority: 0.7 },
    { path: "/work", lastModified: newestDate(projectDates, staticDate), changeFrequency: "monthly", priority: 0.9 },
    ...content.projects.map((project): Entry => ({ path: `/work/${encodeURIComponent(project.slug)}`, lastModified: validDate(project.updatedAt) || staticDate, changeFrequency: "monthly", priority: 0.8 })),
    { path: "/blog", lastModified: newestDate(articleDates, staticDate), changeFrequency: "weekly", priority: 0.9 },
    ...articles.map((article): Entry => ({ path: `/blog/${encodeURIComponent(article.slug)}`, lastModified: validDate(article.updatedAt) || validDate(article.publishedAt) || staticDate, changeFrequency: "monthly", priority: 0.7 })),
    { path: "/contact", lastModified: staticDate, changeFrequency: "yearly", priority: 0.5 },
    { path: "/posts", lastModified: newestDate(postDates, staticDate), changeFrequency: "weekly", priority: 0.6 },
  ];
}

export async function GET() {
  const list = isPreview ? [] : await entries();
  const urls = list.map((entry) => `<url><loc>${xml(new URL(entry.path, `${siteUrl}/`).toString())}</loc><lastmod>${entry.lastModified.toISOString()}</lastmod><changefreq>${entry.changeFrequency}</changefreq><priority>${entry.priority}</priority></url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
  });
}
