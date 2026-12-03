import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getPublishedBlogs, getSiteContent } from "@/lib/content/repository";
import { BlogBrowser } from "@/components/sections/blog-interactions";

// Keeps scheduled articles moving onto the page without an admin save.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Blog", description: "Articles by Shivam Shukla on building products, developer tools and what he is learning.", path: "/blog", alternates: { types: { "application/rss+xml": "/rss.xml" } } });
}

export default async function BlogPage() {
  const [articles, content] = await Promise.all([getPublishedBlogs(), getSiteContent()]);
  return <main id="main-content" className="inner-page blog-page">
    <section className="inner-hero site-container blog-hero"><div><h1>{content.home.writing.title}</h1><p>{content.home.writing.description}</p></div></section>
    <BlogBrowser articles={articles}/>
  </main>;
}
