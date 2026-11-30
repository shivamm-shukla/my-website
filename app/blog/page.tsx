import type { Metadata } from "next";
import { getPublishedBlogs, getSiteContent } from "@/lib/content/repository";
import { BlogBrowser } from "@/components/sections/blog-interactions";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return { title: content.home.writing.title, description: content.home.writing.description, alternates: { canonical: "/blog", types: { "application/rss+xml": "/rss.xml" } } };
}

export default async function BlogPage() {
  const [articles, content] = await Promise.all([getPublishedBlogs(), getSiteContent()]);
  return <main id="main-content" className="inner-page blog-page">
    <section className="inner-hero site-container blog-hero"><div><span className="page-kicker">Writing</span><h1>{content.home.writing.title}</h1><p>{content.home.writing.description}</p></div></section>
    <BlogBrowser articles={articles}/>
  </main>;
}
